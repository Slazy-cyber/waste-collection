import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  await connectDB();
  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role");
  const lga = searchParams.get("lga");

  const query: any = {};
  if (role) query.role = role;
  if (lga) query.localGovernment = lga;

  const users = await User.find(query).select("-password").sort({ createdAt: -1 });
  return NextResponse.json({ users });
}

// Admin can toggle user active status
export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const { userId, isActive } = await request.json();
  await connectDB();

  const user = await User.findByIdAndUpdate(userId, { isActive }, { new: true }).select("-password");
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({ user });
}
