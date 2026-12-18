import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { AdminUser } from "../src/models/AdminUser";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }

  const email = (process.env.EMPLOYER_EMAIL || "employer@gmail.com").trim().toLowerCase();
  const password =
    process.env.EMPLOYER_PASSWORD ||
    (process.env.NODE_ENV === "production" ? "" : "1234");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("EMPLOYER_EMAIL must be a valid email address.");
  }
  if (!password) {
    throw new Error("Set EMPLOYER_PASSWORD before creating the production employer account.");
  }

  await mongoose.connect(uri, {
    dbName: process.env.DB_NAME || process.env.MONGODB_DB_NAME || "rojgaar_db",
  });

  const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matchingUsers = await AdminUser.find({
    email: new RegExp(`^${escapedEmail}$`, "i"),
  }).limit(2);
  if (matchingUsers.length > 1) {
    throw new Error("Multiple admin accounts match EMPLOYER_EMAIL with different letter casing.");
  }

  const existing = matchingUsers[0];
  if (existing && existing.role !== "employer") {
    throw new Error("The requested employer email already belongs to a non-employer account.");
  }

  const user = existing || new AdminUser();
  user.name = "Employer";
  user.email = email;
  user.passwordHash = await bcrypt.hash(password, 12);
  user.role = "employer";
  user.isActive = true;
  user.needsPasswordChange = false;
  user.passwordChangedAt = new Date();
  await user.save();

  console.log(`${existing ? "Updated" : "Created"} employer account: ${email}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
