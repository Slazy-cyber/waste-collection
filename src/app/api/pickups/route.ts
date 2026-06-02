import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Pickup } from "@/models/Pickup";
import { User } from "@/models/User";

const createPickupSchema = z.object({
  address: z.string().min(5, "Address too short"),
  scheduledDate: z.string().optional(),
  notes: z.string().optional(),
  wasteType: z.enum(["general", "recyclable", "hazardous", "bulky"]).default("general"),
});

// GET: List pickups (filtered by role)
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const skip = (page - 1) * limit;

  let query: any = {};

  if (session.user.role === "client") {
    query.client = session.user.id;
  } else if (session.user.role === "psp") {
    // PSP sees pickups in their LGA (pending or assigned to them)
    query.localGovernment = session.user.localGovernment;
    query.$or = [{ status: "pending" }, { psp: session.user.id }];
  } else if (session.user.role === "admin") {
    // Admin sees all, optionally filtered by LGA
    const lga = searchParams.get("lga");
    if (lga) query.localGovernment = lga;
  }

  if (status) query.status = status;

  const [pickups, total] = await Promise.all([
    Pickup.find(query)
      .populate("client", "name email phone localGovernment")
      .populate("psp", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Pickup.countDocuments(query),
  ]);

  return NextResponse.json({ pickups, total, page, pages: Math.ceil(total / limit) });
}

// POST: Client creates a pickup request
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "client") {
    return NextResponse.json({ error: "Only clients can request pickups" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const data = createPickupSchema.parse(body);

    await connectDB();

    const pickup = await Pickup.create({
      client: session.user.id,
      localGovernment: session.user.localGovernment,
      address: data.address,
      scheduledDate: data.scheduledDate ? new Date(data.scheduledDate) : undefined,
      notes: data.notes,
      wasteType: data.wasteType,
      status: "pending",
    });

    return NextResponse.json({ message: "Pickup requested successfully", pickup }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error("Pickup error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
