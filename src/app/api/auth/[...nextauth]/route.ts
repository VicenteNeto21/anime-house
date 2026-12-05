import NextAuth, { type NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const googleClientId = process.env.GOOGLE_CLIENT_ID || '';
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
const anilistClientId = process.env.ANILIST_CLIENT_ID || process.env.NEXT_PUBLIC_ANILIST_CLIENT_ID || '';
const anilistClientSecret = process.env.ANILIST_CLIENT_SECRET || '';

const providers: NextAuthOptions['providers'] = [];

if (googleClientId && googleClientSecret) {
  providers.push(
    GoogleProvider({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    })
  );
}

if (anilistClientId && anilistClientSecret) {
  providers.push({
    id: 'anilist',
    name: 'AniList',
    type: 'oauth',
    clientId: anilistClientId,
    clientSecret: anilistClientSecret,
    authorization: {
      url: 'https://anilist.co/api/v2/oauth/authorize',
      params: { response_type: 'code', scope: '' },
    },
    token: {
      url: 'https://anilist.co/api/v2/oauth/token',
      async request(context) {
        const response = await fetch('https://anilist.co/api/v2/oauth/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            grant_type: 'authorization_code',
            client_id: context.provider.clientId,
            client_secret: context.provider.clientSecret,
            redirect_uri: context.provider.callbackUrl,
            code: context.params.code,
          }),
        });
        const tokens = await response.json();
        if (!response.ok) {
          throw new Error(`ANILIST_TOKEN_ERROR: ${JSON.stringify(tokens)}`);
        }
        return { tokens };
      },
    },
    checks: ['state'],
    userinfo: {
      url: 'https://graphql.anilist.co',
      async request({ tokens }) {
        const response = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokens.access_token}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            query: 'query { Viewer { id name avatar { large } bannerImage } }',
          }),
        });
        const data = await response.json();
        if (!response.ok || !data?.data?.Viewer) {
          throw new Error('ANILIST_VIEWER_ERROR');
        }
        return data.data.Viewer;
      },
    },
    profile(profile) {
      return {
        id: String(profile.id),
        name: profile.name || 'Usuário AniList',
        image: profile.avatar?.large || null,
        banner: profile.bannerImage || null,
      };
    },
  });
}

export const authOptions: NextAuthOptions = {
  debug: process.env.NODE_ENV !== 'production',
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  providers,
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.sub;
        (session as { accessToken?: unknown }).accessToken = token.accessToken;
        (session as { provider?: unknown }).provider = token.provider;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
