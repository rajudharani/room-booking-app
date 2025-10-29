import { getServerSession as getNextAuthServerSession } from "next-auth";
import authOptions from "@/lib/nextauthOptions";

// Centralized helper so API routes/pages can reliably obtain the session
// with our NextAuth configuration (ensures user.role is included).
export async function getServerSession() {
  try {
    const session = await getNextAuthServerSession(authOptions as any);
    return session;
  } catch (error) {
    console.error('Error getting server session:', error);
    return null;
  }
}