import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { isAdminEmail, isAllowedEmail } from "@/lib/access";
import { prisma } from "@/lib/db";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "database"
  },
  pages: {
    signIn: "/login",
    error: "/login"
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ""
    })
  ],
  callbacks: {
    async signIn({ user }) {
      if (!isAllowedEmail(user.email)) {
        return false;
      }

      if (isAdminEmail(user.email)) {
        await prisma.user.updateMany({
          where: { email: user.email },
          data: { role: "ADMIN" }
        });
      }

      return true;
    },
    async session({ session, user }) {
      const userWithRole = user as typeof user & { role?: "USER" | "ADMIN" };
      session.user.id = user.id;
      session.user.role = isAdminEmail(user.email) ? "ADMIN" : userWithRole.role ?? "USER";
      return session;
    }
  }
};
