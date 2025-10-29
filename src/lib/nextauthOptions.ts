import CredentialsProvider from "next-auth/providers/credentials";
import NextAuth, { AuthOptions } from "next-auth";
import { compare } from "bcryptjs";
import { connectDB } from "@/lib/db";

// Import User model dynamically to avoid build errors
let User: any;

// Conditionally add Google provider only if credentials are configured
const providers: any[] = [];

// Add Google provider only if credentials exist
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && 
    process.env.GOOGLE_CLIENT_ID !== "your_google_client_id_here" &&
    process.env.GOOGLE_CLIENT_SECRET !== "your_google_client_secret_here") {
  try {
    const GoogleProvider = require("next-auth/providers/google").default;
    providers.push(
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        allowDangerousEmailAccountLinking: true,
      })
    );
  } catch (error) {
    console.log('Google provider not available:', error);
  }
}

const authOptions: AuthOptions = {
  session: { strategy: "jwt" as const },
  providers: [
    ...providers,
    CredentialsProvider({
      name: "Credentials",
      credentials: { 
        email: { label: "Email", type: "text" }, 
        password: { label: "Password", type: "password" } 
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        
        try {
          await connectDB();
          // Dynamically import User model
          const UserModule = await import("@/models/user");
          User = UserModule.default;
          
          const user = await User.findOne({ email: credentials.email });
          if (!user) return null;
          
          const isValid = await compare(credentials.password, user.passwordHash || "");
          if (!isValid) return null;
          
          return { 
            id: user._id.toString(), 
            name: user.name, 
            email: user.email, 
            role: user.role 
          };
        } catch (error) {
          console.error('Auth error (MongoDB not available):', error);
          // For demo purposes, allow login with demo credentials when MongoDB is not available
          if (credentials.email === 'admin@example.com' && credentials.password === 'admin123') {
            return {
              id: 'demo-admin',
              name: 'Demo Admin',
              email: 'admin@example.com',
              role: 'admin'
            };
          }
          if (credentials.email === 'user@example.com' && credentials.password === 'user123') {
            return {
              id: 'demo-user',
              name: 'Demo User',
              email: 'user@example.com',
              role: 'user'
            };
          }
          return null;
        }
      }
    })
  ],
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development",
  callbacks: {
    async signIn({ user, account, profile }) {
      // Save Google users to MongoDB
      if (account?.provider === 'google') {
        try {
          await connectDB();
          const UserModule = await import("@/models/user");
          const User = UserModule.default;
          
          // Check if user exists
          let dbUser = await User.findOne({ email: user.email });
          
          if (!dbUser) {
            // Check if this is the first user (make them admin)
            const userCount = await User.countDocuments();
            const role = userCount === 0 ? 'admin' : 'user';
            
            // Create new user with Google data
            dbUser = await User.create({
              name: user.name,
              email: user.email,
              role: role,
              passwordHash: null, // No password for Google users
            });
            console.log(`✅ Google user saved to MongoDB: ${dbUser.email} with role: ${role}`);
          } else {
            console.log('✅ Existing Google user:', dbUser.email);
          }
        } catch (error) {
          console.error('Error saving Google user:', error);
          // Continue with sign-in even if MongoDB save fails
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      // On first sign-in, user object is present
      if (user && user.email) {
        token.email = user.email as string;
      }

      // Always try to hydrate id/role from DB using email
      try {
        if (token?.email) {
          await connectDB();
          const UserModule = await import("@/models/user");
          const User = UserModule.default;
          const dbUser = await User.findOne({ email: token.email }).lean();
          if (dbUser) {
            token.id = (dbUser as any)._id.toString();
            token.role = (dbUser as any).role || 'user';
          }
        }
      } catch (e) {
        // fail soft
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session as any).user.id = token.id as string | undefined;
        (session as any).user.role = (token as any).role || 'user';
        (session as any).user.email = token.email as string | undefined;
      }
      return session;
    }
  },
  pages: {
    signIn: '/auth/signin',
  }
};


export default authOptions;