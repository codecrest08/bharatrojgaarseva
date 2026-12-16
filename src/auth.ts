import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db/mongoose";
import { AdminUser } from "@/models/AdminUser";
import type { AdminRole } from "@/types";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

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

        await connectDB();
        const user = await AdminUser.findOne({
          email: parsed.data.email.toLowerCase(),
          isActive: true,
        });
        if (!user) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        user.lastLoginAt = new Date();
        await user.save();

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
        };
        token.role = authenticatedUser.role;
        token.passwordChangedAt = authenticatedUser.passwordChangedAt ?? null;
      }

      if (token.id) {
        await connectDB();
        const dbUser = await AdminUser.findById(token.id).select(
          "isActive role passwordChangedAt needsPasswordChange"
        );
        if (!dbUser || !dbUser.isActive) {
          return {
            ...token,
            id: undefined,
            role: undefined,
            passwordChangedAt: undefined,
            needsPasswordChange: undefined,
          };
        }
        const passwordChangedAt = dbUser.passwordChangedAt?.getTime() ?? null;
        if (passwordChangedAt !== (token.passwordChangedAt ?? null)) {
          return {
            ...token,
            id: undefined,
            role: undefined,
            passwordChangedAt: undefined,
            needsPasswordChange: undefined,
          };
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
