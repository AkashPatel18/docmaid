import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from './prisma'

/**
 * Google OAuth scopes requested by Docmaid.
 *
 * These must exactly match the scopes configured on the
 * GCP OAuth consent screen to avoid the "unverified app" warning.
 *
 * Scope justifications:
 *   - openid / email / profile : Standard identity scopes for sign-in.
 *   - auth/drive.file          : Required to create Google Docs and upload images to Drive.
 *                                This scope grants access only to files that Docmaid creates,
 *                                NOT any pre-existing files in the user's Drive. Since we only
 *                                create new documents (never read existing ones), this narrower
 *                                scope is sufficient and does not require Google verification.
 */
export const GOOGLE_SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.file',
].join(' ')

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: GOOGLE_SCOPES,
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // After sign-in, always redirect to dashboard
      // This ensures the session is established before the redirect completes
      if (url.startsWith(baseUrl)) {
        return `${baseUrl}/dashboard`
      }
      return baseUrl
    },
  },
  pages: {
    signIn: '/',
  },
  session: {
    strategy: 'database',
  },
  secret: process.env.NEXTAUTH_SECRET,
}
