import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

function logOAuthError(stage: string, error: unknown) {
  const authError = error as {
    message?: string;
    code?: string;
    status?: number;
    name?: string;
  } | null;

  console.error(`[auth/callback] ${stage}`, {
    message: authError?.message ?? 'Unknown OAuth error',
    code: authError?.code ?? null,
    status: authError?.status ?? null,
    name: authError?.name ?? null,
  });
}

function getSafeNextPath(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/dashboard';
}

export async function GET(request: NextRequest) {
  console.info('[auth/callback] GOOGLE OAUTH CALLBACK START');

  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = getSafeNextPath(requestUrl.searchParams.get('next'));
  const origin = requestUrl.origin;
  const callbackError = requestUrl.searchParams.get('error');
  const loginError = (message: string) => NextResponse.redirect(
    `${origin}/login?redirect=${encodeURIComponent(next)}&error=${encodeURIComponent(message)}`
  );

  if (callbackError) {
    logOAuthError('GOOGLE OAUTH PROVIDER ERROR', {
      message: requestUrl.searchParams.get('error_description') || callbackError,
      code: callbackError,
      status: null,
      name: 'OAuthCallbackError',
    });
    return loginError('Login Google gagal. Silakan coba lagi.');
  }

  if (!code) {
    logOAuthError('GOOGLE OAUTH CODE MISSING', {
      message: 'Authorization code tidak ditemukan pada callback URL.',
      code: 'missing_code',
      status: 400,
      name: 'OAuthCallbackError',
    });
    return loginError('Login Google gagal. Silakan coba lagi.');
  }

  console.info('[auth/callback] GOOGLE OAUTH CODE RECEIVED');

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch (error) {
            logOAuthError('GOOGLE OAUTH COOKIE WRITE ERROR', error);
          }
        },
      },
    }
  );

  const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError || !exchangeData.session) {
    logOAuthError('GOOGLE OAUTH EXCHANGE ERROR', exchangeError || {
      message: 'Exchange berhasil tetapi session kosong.',
      code: 'missing_session',
      status: 500,
      name: 'OAuthSessionError',
    });
    return loginError('Login Google gagal. Silakan coba lagi.');
  }
  console.info('[auth/callback] GOOGLE OAUTH EXCHANGE SUCCESS');

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    logOAuthError('GOOGLE OAUTH USER ERROR', userError || {
      message: 'Authenticated user tidak ditemukan setelah exchange.',
      code: 'missing_user',
      status: 401,
      name: 'OAuthUserError',
    });
    return loginError('Login Google gagal. Silakan coba lagi.');
  }

  const user = userData.user;
  console.info('[auth/callback] GOOGLE OAUTH USER', { id: user.id, email: user.email ?? null });

  const { data: profile, error: profileCheckError } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('id', user.id)
    .maybeSingle();
  if (profileCheckError) {
    logOAuthError('GOOGLE OAUTH PROFILE CHECK ERROR', profileCheckError);
    return loginError('Login Google gagal. Silakan coba lagi.');
  }
  console.info('[auth/callback] GOOGLE OAUTH PROFILE CHECK', {
    exists: Boolean(profile),
    role: profile?.role ?? null,
  });

  if (!profile) {
    const fallbackName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
    const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture || null;
    const { error: profileInsertError } = await supabase.from('profiles').insert({
      id: user.id,
      full_name: fallbackName,
      role: 'customer',
      avatar_url: avatarUrl,
    });
    if (profileInsertError) {
      logOAuthError('GOOGLE OAUTH PROFILE INSERT ERROR', profileInsertError);
      return loginError('Login Google gagal. Silakan coba lagi.');
    }
    console.info('[auth/callback] GOOGLE OAUTH PROFILE UPSERT SUCCESS', { action: 'created', userId: user.id });
  } else {
    console.info('[auth/callback] GOOGLE OAUTH PROFILE UPSERT SUCCESS', { action: 'existing', userId: user.id });
  }

  console.info('[auth/callback] GOOGLE OAUTH REDIRECT', { next });
  return NextResponse.redirect(`${origin}${next}`);
}
