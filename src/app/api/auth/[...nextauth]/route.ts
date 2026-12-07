import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

const baseHandler = NextAuth(authOptions);

async function rewriteMalAuthorizeResponse(response: Response): Promise<Response> {
  const location = response.headers.get('location');

  if (location && location.startsWith('https://myanimelist.net/v1/oauth2/authorize')) {
    const rewrittenLocation = location.replace(
      'code_challenge_method=S256',
      'code_challenge_method=plain'
    );
    const headers = new Headers();
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'set-cookie' && key.toLowerCase() !== 'location') {
        headers.append(key, value);
      }
    });
    const setCookies = response.headers.getSetCookie?.() ?? [];
    for (const cookie of setCookies) {
      headers.append('set-cookie', cookie);
    }
    headers.set('location', rewrittenLocation);

    return new Response(null, {
      status: response.status,
      headers,
    });
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const rawText = await response.text();
    const updatedText =
      rawText.includes('myanimelist.net/v1/oauth2/authorize') &&
      rawText.includes('code_challenge_method=S256')
        ? rawText.replace('code_challenge_method=S256', 'code_challenge_method=plain')
        : rawText;

    return new Response(updatedText, {
      status: response.status,
      headers: response.headers,
    });
  }

  return response;
}

export async function GET(req: Request, ctx: unknown) {
  const response = await (baseHandler as (r: Request, c: unknown) => Promise<Response>)(req, ctx);
  return rewriteMalAuthorizeResponse(response);
}

export async function POST(req: Request, ctx: unknown) {
  const response = await (baseHandler as (r: Request, c: unknown) => Promise<Response>)(req, ctx);
  return rewriteMalAuthorizeResponse(response);
}
