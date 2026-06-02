import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Pickup } from "@/models/Pickup";
import { Payment } from "@/models/Payment";
import { User } from "@/models/User";
import { startOfMonth, endOfMonth } from "date-fns";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  await connectDB();

  const { searchParams } = new URL(request.url);
  const monthStr = searchParams.get("month"); // YYYY-MM
  const lga = searchParams.get("lga");

  const targetDate = monthStr ? new Date(monthStr + "-01") : new Date();
  const monthStart = startOfMonth(targetDate);
  const monthEnd = endOfMonth(targetDate);

  const dateFilter = { createdAt: { $gte: monthStart, $lte: monthEnd } };
  const lgaFilter = lga ? { localGovernment: lga } : {};

  const [
    totalClients,
    totalPSPs,
    totalPickups,
    pendingPickups,
    completedPickups,
    totalRevenue,
    pspTrips,
    recentPickups,
  ] = await Promise.all([
    User.countDocuments({ role: "client", ...lgaFilter }),
    User.countDocuments({ role: "psp", ...lgaFilter }),
    Pickup.countDocuments({ ...lgaFilter }),
    Pickup.countDocuments({ status: "pending", ...lgaFilter }),
    Pickup.countDocuments({ status: "completed", ...lgaFilter }),
    Payment.aggregate([
      { $match: { status: "successful", ...lgaFilter } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    // PSP trips this month
    Pickup.aggregate([
      {
        $match: {
          status: "completed",
          completedAt: { $gte: monthStart, $lte: monthEnd },
          psp: { $ne: null },
          ...lgaFilter,
        },
      },
      {
        $group: {
          _id: "$psp",
          trips: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "pspInfo",
        },
      },
      { $unwind: "$pspInfo" },
      {
        $project: {
          _id: 1,
          trips: 1,
          name: "$pspInfo.name",
          email: "$pspInfo.email",
          localGovernment: "$pspInfo.localGovernment",
        },
      },
      { $sort: { trips: -1 } },
    ]),
    Pickup.find({ ...lgaFilter })
      .populate("client", "name email")
      .populate("psp", "name")
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  return NextResponse.json({
    overview: {
      totalClients,
      totalPSPs,
      totalPickups,
      pendingPickups,
      completedPickups,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
    pspTrips,
    recentPickups,
    month: {
      start: monthStart,
      end: monthEnd,
      label: targetDate.toLocaleString("default", { month: "long", year: "numeric" }),
    },
  });
}
