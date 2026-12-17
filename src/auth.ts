import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db/mongoose";
import { AdminUser } from "@/models/AdminUser";
import type { AdminRole } from "@/types";
import type { JWT } from "next-auth/jwt";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function matchesEnvironmentAdmin(email: string, password: string) {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredEmail || !configuredPassword || email !== configuredEmail) {
    return false;
  }

  const supplied = Buffer.from(password);
  const expected = Buffer.from(configuredPassword);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function clearAdminToken(token: JWT): JWT {
  return {
    ...token,
    id: undefined,
    role: undefined,
    passwordChangedAt: undefined,
    needsPasswordChange: undefined,
    authSource: undefined,
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.trim().toLowerCase();
        let user;
        try {
          await connectDB();
          user = await AdminUser.findOne({
            email,
            isActive: true,
          });
        } catch (error) {
          console.error(
            "Admin database lookup failed; checking configured environment credentials.",
            error instanceof Error ? error.name : "Unknown error"
          );
          if (!matchesEnvironmentAdmin(email, parsed.data.password)) return null;
          return {
            id: "environment-admin",
            email,
            name: "Super Admin",
            role: "super_admin",
            passwordChangedAt: null,
            authSource: "environment",
          };
        }

        if (!user) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        user.lastLoginAt = new Date();
        try {
          await user.save();
        } catch (error) {
          console.error(
            "Admin authenticated, but last-login timestamp could not be saved.",
            error instanceof Error ? error.name : "Unknown error"
          );
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role as AdminRole,
          passwordChangedAt: user.passwordChangedAt?.getTime() ?? null,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const authenticatedUser = user as {
          role?: AdminRole;
          passwordChangedAt?: number | null;
          authSource?: "environment";
        };
        token.role = authenticatedUser.role;
        token.passwordChangedAt = authenticatedUser.passwordChangedAt ?? null;
        token.authSource = authenticatedUser.authSource;
      }

      if (token.authSource === "environment") {
        try {
          await connectDB();
          const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
          const configuredPassword = process.env.ADMIN_PASSWORD;
          const dbUser = configuredEmail
            ? await AdminUser.findOne({ email: configuredEmail }).select(
                "isActive role passwordHash passwordChangedAt needsPasswordChange"
              )
            : null;

          if (
            !dbUser ||
            !dbUser.isActive ||
            !configuredPassword ||
            !(await bcrypt.compare(configuredPassword, dbUser.passwordHash))
          ) {
            return clearAdminToken(token);
          }

          token.id = dbUser._id.toString();
          token.role = dbUser.role as AdminRole;
          token.passwordChangedAt = dbUser.passwordChangedAt?.getTime() ?? null;
          token.needsPasswordChange = dbUser.needsPasswordChange;
          delete token.authSource;
          return token;
        } catch (error) {
          console.error(
            "Could not revalidate the environment admin while the database is unavailable.",
            error instanceof Error ? error.name : "Unknown error"
          );
          token.role = "super_admin";
          token.needsPasswordChange = false;
          return token;
        }
      }

      if (token.id) {
        let dbUser;
        try {
          await connectDB();
          dbUser = await AdminUser.findById(token.id).select(
            "isActive role passwordChangedAt needsPasswordChange"
          );
        } catch (error) {
          console.error(
            "Could not refresh the admin session because the database is unavailable.",
            error instanceof Error ? error.name : "Unknown error"
          );
          return token;
        }
        if (!dbUser || !dbUser.isActive) {
          return clearAdminToken(token);
        }
        const passwordChangedAt = dbUser.passwordChangedAt?.getTime() ?? null;
        if (passwordChangedAt !== (token.passwordChangedAt ?? null)) {
          return clearAdminToken(token);
        }
        token.role = dbUser.role as AdminRole;
        token.needsPasswordChange = dbUser.needsPasswordChange;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.role = token.role as AdminRole;
        session.user.needsPasswordChange = token.needsPasswordChange === true;
      }
      return session;
    },
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.JWT_SECRET,
});
