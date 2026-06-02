/**
 * Seed script: creates an admin user
 * Run: npx tsx src/lib/seed.ts
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/waste-collection";

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: String,
    localGovernment: String,
    phone: String,
    isActive: { type: Boolean, default: true },
  }, { timestamps: true });

  const User = mongoose.models.User || mongoose.model("User", UserSchema);

  // Check if admin exists
  const existing = await User.findOne({ email: "admin@wastecollect.ng" });
  if (existing) {
    console.log("Admin already exists:", existing.email);
    process.exit(0);
  }

  const password = await bcrypt.hash("Admin@1234", 12);
  await User.create({
    name: "System Admin",
    email: "admin@wastecollect.ng",
    password,
    role: "admin",
    localGovernment: "Ibadan North",
    phone: "08000000000",
    isActive: true,
  });

  console.log("✅ Admin created:");
  console.log("   Email:    admin@wastecollect.ng");
  console.log("   Password: Admin@1234");
  console.log("   ⚠️  Change this password after first login!");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
