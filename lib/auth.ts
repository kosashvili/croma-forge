import NextAuth from 'next-auth'
import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'

interface FigmaProfile {
  id: string
  handle: string
  email: string
  img_url: string
}

// Figma OAuth provider
const FigmaProvider = {
  id: 'figma',
  name: 'Figma',
  type: 'oauth' as const,
  authorization: {
    url: 'https://www.figma.com/oauth?scope=file_content:read,current_user:read&response_type=code',
  },
  token: {
    url: 'https://api.figma.com/v1/oauth/token',
    async request(context: {
      provider: { clientId?: string; clientSecret?: string; callbackUrl: string }
      params: { code?: string }
      tokens?: unknown
    }) {
      const params = new URLSearchParams({
        client_id: context.provider.clientId ?? '',
        client_secret: context.provider.clientSecret ?? '',
        redirect_uri: context.provider.callbackUrl,
        code: context.params.code ?? '',
        grant_type: 'authorization_code',
      })
      const res = await fetch(
        `https://api.figma.com/v1/oauth/token?${params.toString()}`,
        { method: 'POST' }
      )
      const tokens = await res.json()
      return { tokens }
    },
  },
  userinfo: {
    url: 'https://api.figma.com/v1/me',
    async request({ tokens }: { tokens: { access_token?: string } }) {
      const res = await fetch('https://api.figma.com/v1/me', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      })
      return res.json()
    },
  },
  clientId: process.env.FIGMA_CLIENT_ID!,
  clientSecret: process.env.FIGMA_CLIENT_SECRET!,
  checks: ['state'] as ('state' | 'pkce' | 'none')[],
  profile(profile: FigmaProfile) {
    return {
      id: String(profile.id),
      name: profile.handle,
      email: profile.email,
      image: profile.img_url,
    }
  },
}

// Dev credentials provider — only active in development
const DevCredentialsProvider = Credentials({
  id: 'dev-credentials',
  name: 'Dev Login',
  credentials: {
    email: { label: 'Email', type: 'email' },
    name: { label: 'Name', type: 'text' },
  },
  async authorize(credentials) {
    if (process.env.NODE_ENV !== 'development') return null
    if (!credentials?.email) return null

    const email = String(credentials.email)
    const displayName = credentials.name
      ? String(credentials.name)
      : email.split('@')[0]

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: displayName,
      },
    })

    return { id: user.id, name: user.name, email: user.email, image: null }
  },
})

export const config: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  providers: [
    FigmaProvider,
    ...(process.env.NODE_ENV === 'development' ? [DevCredentialsProvider] : []),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    session({ session, user, token }) {
      if (session.user) {
        session.user.id = user?.id ?? token?.sub ?? ''
      }
      return session
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isLoginPage = nextUrl.pathname.startsWith('/login')

      if (!isLoginPage && !isLoggedIn) {
        return Response.redirect(new URL('/login', nextUrl))
      }
      if (isLoginPage && isLoggedIn) {
        return Response.redirect(new URL('/', nextUrl))
      }
      return true
    },
  },
  session: { strategy: 'database' },
}

export const { handlers, auth, signIn, signOut } = NextAuth(config)
