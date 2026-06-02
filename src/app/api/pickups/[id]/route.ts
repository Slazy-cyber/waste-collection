import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Pickup } from "@/models/Pickup";

// GET single pickup
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const pickup = await Pickup.findById(params.id)
    .populate("client", "name email phone address")
    .populate("psp", "name email phone");

  if (!pickup) return NextResponse.json({ error: "Pickup not found" }, { status: 404 });

  // Access control
  if (
    session.user.role === "client" && pickup.client._id.toString() !== session.user.id ||
    session.user.role === "psp" && pickup.localGovernment !== session.user.localGovernment
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ pickup });
}

// PATCH: Update pickup status
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { status, action } = body;

    await connectDB();
    const pickup = await Pickup.findById(params.id);
    if (!pickup) return NextResponse.json({ error: "Pickup not found" }, { status: 404 });

    // PSP accepts a pending pickup
    if (action === "accept" && session.user.role === "psp") {
      if (pickup.localGovernment !== session.user.localGovernment) {
        return NextResponse.json({ error: "You can only accept pickups in your LGA" }, { status: 403 });
      }
      if (pickup.status !== "pending") {
        return NextResponse.json({ error: "Pickup is no longer available" }, { status: 409 });
      }
      pickup.psp = session.user.id as any;
      pickup.status = "accepted";
    }

    // PSP marks as in_progress or completed
    else if (["in_progress", "completed"].includes(status) && session.user.role === "psp") {
      if (pickup.psp?.toString() !== session.user.id) {
        return NextResponse.json({ error: "Not your pickup" }, { status: 403 });
      }
      pickup.status = status;
      if (status === "completed") pickup.completedAt = new Date();
    }

    // Client cancels
    else if (action === "cancel" && session.user.role === "client") {
      if (pickup.client.toString() !== session.user.id) {
        return NextResponse.json({ error: "Not your pickup" }, { status: 403 });
      }
      if (!["pending", "accepted"].includes(pickup.status)) {
        return NextResponse.json({ error: "Cannot cancel at this stage" }, { status: 409 });
      }
      pickup.status = "cancelled";
    }

    // Admin can force any status
    else if (session.user.role === "admin" && status) {
      pickup.status = status;
      if (status === "completed") pickup.completedAt = new Date();
    }

    else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await pickup.save();
    return NextResponse.json({ message: "Pickup updated", pickup });
  } catch (error) {
    console.error("Pickup PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
