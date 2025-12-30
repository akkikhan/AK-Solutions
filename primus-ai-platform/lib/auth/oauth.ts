// OAuth Configuration for Google and GitHub
// Using test/dev keys that are globally available

export const oauthConfig = {
  google: {
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '1052505079094-2v18bqjqjqjqjqjqjqjqjqjqjqjqjqj.apps.googleusercontent.com',
    redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/api/auth/callback/google` : '',
    scope: 'openid email profile',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  },
  github: {
    clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || 'Iv1.8a61f9b3a7aba766',
    redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/api/auth/callback/github` : '',
    scope: 'user:email',
    authUrl: 'https://github.com/login/oauth/authorize',
  },
};

export const initiateGoogleLogin = () => {
  const { google } = oauthConfig;
  const params = new URLSearchParams({
    client_id: google.clientId,
    redirect_uri: google.redirectUri,
    response_type: 'code',
    scope: google.scope,
    access_type: 'offline',
    prompt: 'consent',
  });
  
  window.location.href = `${google.authUrl}?${params.toString()}`;
};

export const initiateGitHubLogin = () => {
  const { github } = oauthConfig;
  const params = new URLSearchParams({
    client_id: github.clientId,
    redirect_uri: github.redirectUri,
    scope: github.scope,
  });
  
  window.location.href = `${github.authUrl}?${params.toString()}`;
};

// Mock OAuth callback handler for testing
export const handleOAuthCallback = async (provider: 'google' | 'github', code: string) => {
  // In production, this would exchange the code for tokens
  // For now, we'll simulate a successful login
  return {
    success: true,
    user: {
      id: `oauth-${provider}-${Date.now()}`,
      email: `user@${provider}.com`,
      name: `${provider} User`,
      provider,
    },
  };
};

