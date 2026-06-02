import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { Pickup } from "@/models/Pickup";
import { generateReference, generateReceiptNumber, PICKUP_FEE } from "@/lib/utils";

// GET: List payments
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  let query: any = {};
  if (session.user.role === "client") query.client = session.user.id;
  else if (session.user.role === "psp") query.psp = session.user.id;
  else if (session.user.role === "admin") {
    const lga = new URL(request.url).searchParams.get("lga");
    if (lga) query.localGovernment = lga;
  }

  const payments = await Payment.find(query)
    .populate("client", "name email")
    .populate("psp", "name email")
    .populate("pickup", "address wasteType scheduledDate completedAt")
    .sort({ createdAt: -1 });

  return NextResponse.json({ payments });
}

// POST: Client initiates payment for a completed pickup
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "client") {
    return NextResponse.json({ error: "Only clients can make payments" }, { status: 403 });
  }

  try {
    const { pickupId } = await request.json();
    if (!pickupId) return NextResponse.json({ error: "pickupId required" }, { status: 400 });

    await connectDB();

    const pickup = await Pickup.findById(pickupId);
    if (!pickup) return NextResponse.json({ error: "Pickup not found" }, { status: 404 });
    if (pickup.client.toString() !== session.user.id) {
      return NextResponse.json({ error: "Not your pickup" }, { status: 403 });
    }
    if (pickup.status !== "completed") {
      return NextResponse.json({ error: "Can only pay for completed pickups" }, { status: 409 });
    }
    if (!pickup.psp) {
      return NextResponse.json({ error: "No PSP assigned to this pickup" }, { status: 409 });
    }

    // Check no existing successful payment
    const existing = await Payment.findOne({ pickup: pickupId, status: "successful" });
    if (existing) {
      return NextResponse.json({ error: "Pickup already paid" }, { status: 409 });
    }

    const reference = generateReference();
    const receiptNumber = generateReceiptNumber();

    // create pending payment record
    const payment = await Payment.create({
      pickup: pickupId,
      client: session.user.id,
      psp: pickup.psp,
      amount: PICKUP_FEE,
      status: "pending",
      reference,
      receiptNumber,
      localGovernment: pickup.localGovernment,
    });

    // Initialize Paystack transaction
    const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
    const callbackUrl = process.env.PAYSTACK_CALLBACK_URL || `http://localhost:3000/api/payments/verify`;
    if (!PAYSTACK_SECRET) {
      return NextResponse.json({ error: "Server Paystack not configured" }, { status: 500 });
    }

    if (PAYSTACK_SECRET.startsWith("pk_")) {
      return NextResponse.json(
        { error: "PAYSTACK_SECRET_KEY is invalid. Use your Paystack secret key (sk_test_... or sk_live_...)." },
        { status: 500 }
      );
    }

    try {
      const initRes = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
        },
        body: JSON.stringify({
          email: session.user.email,
          amount: PICKUP_FEE * 100, // kobo
          reference,
          callback_url: callbackUrl,
        }),
      });

      const initData = await initRes.json();
      if (!initRes.ok || !initData || !initData.data) {
        // mark payment failed
        payment.status = "failed";
        await payment.save();
        console.error("Paystack init failed:", initData);
        const paystackMessage = initData?.message || "Payment initialization failed";
        return NextResponse.json({ error: paystackMessage }, { status: 502 });
      }

      return NextResponse.json({
        authorization_url: initData.data.authorization_url,
        access_code: initData.data.access_code,
        reference: initData.data.reference,
        payment,
      });
    } catch (err) {
      console.error("Paystack init error:", err);
      payment.status = "failed";
      await payment.save();
      return NextResponse.json({ error: "Payment initialization error" }, { status: 500 });
    }
  } catch (error) {
    console.error("Payment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
