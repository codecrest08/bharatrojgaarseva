import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import "../src/models";
import { AdminUser } from "../src/models/AdminUser";
import { assertProductionAdminPassword } from "../src/lib/env";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }

  const configuredEmail = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!configuredEmail || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in the server environment before creating an admin.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredEmail)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }
  const minimumPasswordLength =
    process.env.NODE_ENV === "production" ? 12 : process.env.NODE_ENV === "development" ? 4 : 6;
  if (password.length < minimumPasswordLength) {
    throw new Error(`ADMIN_PASSWORD must be at least ${minimumPasswordLength} characters.`);
  }

  const email = configuredEmail.toLowerCase();
  assertProductionAdminPassword(password);

  await mongoose.connect(uri, {
    dbName: process.env.DB_NAME || process.env.MONGODB_DB_NAME || "rojgaar_db",
  });

  const database = mongoose.connection.db;
  if (!database) {
    throw new Error("Connected MongoDB database is unavailable.");
  }

  const existingCollections = new Set(
    (await database.listCollections({}, { nameOnly: true }).toArray()).map(
      (collection) => collection.name
    )
  );
  for (const modelName of mongoose.modelNames()) {
    const model = mongoose.model(modelName);
    if (!existingCollections.has(model.collection.collectionName)) {
      await model.createCollection();
    }
    await model.createIndexes();
  }

  const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matchingAdmins = await AdminUser.find({
    email: new RegExp(`^${escapedEmail}$`, "i"),
  }).limit(2);
  if (matchingAdmins.length > 1) {
    throw new Error("Multiple admin accounts match ADMIN_EMAIL with different letter casing.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = matchingAdmins[0] || new AdminUser();
  admin.name = "Super Admin";
  admin.email = email;
  admin.passwordHash = passwordHash;
  admin.role = "super_admin";
  admin.isActive = true;
  admin.needsPasswordChange = false;
  admin.passwordChangedAt = new Date();
  await admin.save();

  console.log(`${matchingAdmins.length ? "Updated" : "Created"} super admin: ${email}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
