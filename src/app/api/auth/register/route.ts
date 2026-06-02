import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["client", "psp"]),
  localGovernment: z.string().min(1, "Local government is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { error: "Server is missing MONGODB_URI. Create .env.local from .env.local.example and restart the dev server." },
        { status: 500 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const user = await User.create({
      ...data,
      isActive: true,
    });

    return NextResponse.json(
      { message: "Account created successfully", user: { id: user._id, email: user.email, role: user.role } },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }

    if (error instanceof Error && error.message.includes("MONGODB_URI")) {
      return NextResponse.json(
        { error: "Database is not configured. Check .env.local and restart the dev server." },
        { status: 500 }
      );
    }

    console.error("Register error:", error);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "production"
            ? "Internal server error"
            : error instanceof Error
              ? error.message
              : "Internal server error",
      },
      { status: 500 }
    );
  }
}
