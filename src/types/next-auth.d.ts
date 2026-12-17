import type { DefaultSession } from "next-auth";
import type { AdminRole } from "@/types";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role?: AdminRole;
      needsPasswordChange: boolean;
    };
  }

  interface User {
    role?: AdminRole;
    passwordChangedAt?: number | null;
    authSource?: "environment";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: AdminRole;
    passwordChangedAt?: number | null;
    needsPasswordChange?: boolean;
    authSource?: "environment";
  }
}
