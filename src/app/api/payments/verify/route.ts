import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Payment } from "@/models/Payment";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");
    if (!reference) return NextResponse.json({ error: "reference required" }, { status: 400 });

    await connectDB();

    const payment = await Payment.findOne({ reference });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

    const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
    if (!PAYSTACK_SECRET) return NextResponse.json({ error: "Paystack not configured" }, { status: 500 });

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
    });

    const data = await res.json();
    if (!res.ok || !data || !data.data) {
      console.error("Paystack verify failed:", data);
      return NextResponse.json({ error: "Verification failed" }, { status: 502 });
    }

    const status = data.data.status; // 'success' etc.
    if (status === "success") {
      payment.status = "successful";
      payment.paidAt = new Date();
      await payment.save();
      return NextResponse.json({ message: "Payment verified", payment });
    }

    // If not success, mark failed
    payment.status = "failed";
    await payment.save();
    return NextResponse.json({ message: "Payment not successful", detail: data.data, payment });
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
