import crypto from 'node:crypto';
import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const googleClientId = process.env.GOOGLE_CLIENT_ID || '';
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
const anilistClientId = process.env.ANILIST_CLIENT_ID || process.env.NEXT_PUBLIC_ANILIST_CLIENT_ID || '';
const anilistClientSecret = process.env.ANILIST_CLIENT_SECRET || '';
const malClientId = process.env.MAL_CLIENT_ID || '';
const malClientSecret = process.env.MAL_CLIENT_SECRET || '';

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

if (malClientId) {
  providers.push({
    id: 'myanimelist',
    name: 'MyAnimeList',
    type: 'oauth',
    clientId: malClientId,
    clientSecret: malClientSecret || 'MAL_PUBLIC_CLIENT',
    checks: ['pkce', 'state'],
    authorization: {
      url: 'https://myanimelist.net/v1/oauth2/authorize',
      params: { response_type: 'code', scope: '' },
    },
    token: {
      url: 'https://myanimelist.net/v1/oauth2/token',
      async request(context) {
        const rawVerifier = context.checks.code_verifier;
        if (!rawVerifier) {
          throw new Error('MAL_PKCE_ERROR: code_verifier ausente');
        }

        // openid-client envia base64url(sha256(code_verifier)) como code_challenge;
        // como o MAL só aceita code_challenge_method=plain, enviamos o mesmo valor como verifier.
        const plainVerifier = crypto
          .createHash('sha256')
          .update(rawVerifier)
          .digest('base64url');

        const body = new URLSearchParams({
          client_id: context.provider.clientId || malClientId,
          grant_type: 'authorization_code',
          code: String(context.params.code || ''),
          redirect_uri: context.provider.callbackUrl,
          code_verifier: plainVerifier,
        });

        if (malClientSecret) {
          body.set('client_secret', malClientSecret);
        }

        const response = await fetch('https://myanimelist.net/v1/oauth2/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          body: body.toString(),
        });

        const tokens = await response.json();
        if (!response.ok) {
          throw new Error(`MAL_TOKEN_ERROR: ${JSON.stringify(tokens)}`);
        }
        return { tokens };
      },
    },
    userinfo: {
      url: 'https://api.myanimelist.net/v2/users/@me?fields=anime_statistics',
      async request({ tokens }) {
        const response = await fetch(
          'https://api.myanimelist.net/v2/users/@me?fields=anime_statistics',
          {
            headers: {
              Authorization: `Bearer ${tokens.access_token}`,
              Accept: 'application/json',
            },
          }
        );
        const data = await response.json();
        if (!response.ok || !data?.id) {
          throw new Error(`MAL_USERINFO_ERROR: ${JSON.stringify(data)}`);
        }
        return data;
      },
    },
    profile(profile) {
      return {
        id: String(profile.id),
        name: profile.name || 'Usuário MyAnimeList',
        image: profile.picture || null,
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
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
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
