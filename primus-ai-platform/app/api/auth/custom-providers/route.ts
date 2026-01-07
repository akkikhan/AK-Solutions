import { NextResponse } from 'next/server';
import { authService, getConfiguredProviders } from '@/lib/services/auth-service';

export async function GET() {
  try {
    const configuredProviders = getConfiguredProviders();
    const defaultProvider = authService.getDefaultProvider();
    
    const providers = configuredProviders.map(name => ({
      name,
      isDefault: name === defaultProvider,
      authUrl: authService.getAuthUrl(name),
      displayName: getDisplayName(name),
      icon: getProviderIcon(name),
    }));

    return NextResponse.json({
      success: true,
      providers,
      defaultProvider,
    });
  } catch (error) {
    console.error('Error fetching auth providers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch providers' },
      { status: 500 }
    );
  }
}

function getDisplayName(provider: string): string {
  const names: Record<string, string> = {
    'azure-ad': 'Microsoft',
    'google': 'Google',
    'mock': 'Demo Login',
    'local': 'Email/Password',
  };
  return names[provider] || provider;
}

function getProviderIcon(provider: string): string {
  const icons: Record<string, string> = {
    'azure-ad': '/icons/microsoft.svg',
    'google': '/icons/google.svg',
    'mock': '/icons/demo.svg',
    'local': '/icons/email.svg',
  };
  return icons[provider] || '/icons/default.svg';
}



