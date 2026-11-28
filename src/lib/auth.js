import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { sendEmail } from "@/lib/mailer";
import { welcomeEmailTemplate } from "@/lib/email-templates";

const providers = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        throw new Error("Email and password are required.");
      }

      await connectDB();
      const user = await User.findOne({
        email: credentials.email.toLowerCase().trim(),
      }).lean();

      if (!user || !user.password) {
        throw new Error("Invalid email or password.");
      }

      const isValid = await bcrypt.compare(credentials.password, user.password);
      if (!isValid) {
        throw new Error("Invalid email or password.");
      }

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.email) {
        await connectDB();
        const email = user.email.toLowerCase().trim();
        let existing = await User.findOne({ email });
        if (!existing) {
          existing = await User.create({
            name: user.name,
            email,
            image: user.image,
            role: "CUSTOMER",
          });
          sendEmail({
            to: email,
            subject: "Welcome to ATELIER NOIR",
            html: welcomeEmailTemplate({ name: user.name }),
          }).catch((err) => console.error("Welcome email failed:", err));
        }
        user.id = existing._id.toString();
        user.role = existing.role;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "CUSTOMER";
      } else if (token.email && !token.role) {
        await connectDB();
        const dbUser = await User.findOne({ email: token.email })
          .select("_id role")
          .lean();
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.role = token.role || "CUSTOMER";
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
