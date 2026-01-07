// Localization & Multi-Region Service
// Handles internationalization and regional deployments

export type SupportedLanguage = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'zh' | 'ko' | 'pt' | 'ar' | 'hi';
export type Region = 'us-east' | 'us-west' | 'eu-west' | 'eu-central' | 'ap-southeast' | 'ap-northeast';

export interface LocaleConfig {
  language: SupportedLanguage;
  region: Region;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  currency: string;
  numberFormat: {
    decimal: string;
    thousands: string;
  };
}

export interface RegionConfig {
  id: Region;
  name: string;
  countries: string[];
  dataCenter: string;
  latency: number; // ms
  features: string[];
  compliance: string[];
  status: 'active' | 'limited' | 'coming_soon';
}

export interface TranslationSet {
  language: SupportedLanguage;
  namespace: string;
  translations: Record<string, string>;
  version: number;
  updatedAt: Date;
}

// Available regions
const regions: RegionConfig[] = [
  {
    id: 'us-east',
    name: 'US East (Virginia)',
    countries: ['US', 'CA', 'MX'],
    dataCenter: 'AWS us-east-1',
    latency: 20,
    features: ['all'],
    compliance: ['soc2', 'hipaa'],
    status: 'active',
  },
  {
    id: 'us-west',
    name: 'US West (Oregon)',
    countries: ['US', 'CA'],
    dataCenter: 'AWS us-west-2',
    latency: 30,
    features: ['all'],
    compliance: ['soc2'],
    status: 'active',
  },
  {
    id: 'eu-west',
    name: 'EU West (Ireland)',
    countries: ['GB', 'IE', 'FR', 'ES', 'PT'],
    dataCenter: 'AWS eu-west-1',
    latency: 40,
    features: ['all'],
    compliance: ['gdpr', 'soc2'],
    status: 'active',
  },
  {
    id: 'eu-central',
    name: 'EU Central (Frankfurt)',
    countries: ['DE', 'AT', 'CH', 'NL', 'BE', 'PL'],
    dataCenter: 'AWS eu-central-1',
    latency: 35,
    features: ['all'],
    compliance: ['gdpr', 'soc2', 'iso27001'],
    status: 'active',
  },
  {
    id: 'ap-southeast',
    name: 'Asia Pacific (Singapore)',
    countries: ['SG', 'MY', 'ID', 'TH', 'VN', 'PH', 'AU', 'NZ'],
    dataCenter: 'AWS ap-southeast-1',
    latency: 80,
    features: ['core'],
    compliance: ['soc2'],
    status: 'active',
  },
  {
    id: 'ap-northeast',
    name: 'Asia Pacific (Tokyo)',
    countries: ['JP', 'KR'],
    dataCenter: 'AWS ap-northeast-1',
    latency: 100,
    features: ['core'],
    compliance: ['soc2'],
    status: 'active',
  },
];

// Language configurations
const languages: Record<SupportedLanguage, {
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  defaultRegion: Region;
  defaultTimezone: string;
  dateFormat: string;
  currency: string;
}> = {
  en: { name: 'English', nativeName: 'English', direction: 'ltr', defaultRegion: 'us-east', defaultTimezone: 'America/New_York', dateFormat: 'MM/DD/YYYY', currency: 'USD' },
  es: { name: 'Spanish', nativeName: 'Espanol', direction: 'ltr', defaultRegion: 'us-east', defaultTimezone: 'America/Mexico_City', dateFormat: 'DD/MM/YYYY', currency: 'EUR' },
  fr: { name: 'French', nativeName: 'Francais', direction: 'ltr', defaultRegion: 'eu-west', defaultTimezone: 'Europe/Paris', dateFormat: 'DD/MM/YYYY', currency: 'EUR' },
  de: { name: 'German', nativeName: 'Deutsch', direction: 'ltr', defaultRegion: 'eu-central', defaultTimezone: 'Europe/Berlin', dateFormat: 'DD.MM.YYYY', currency: 'EUR' },
  ja: { name: 'Japanese', nativeName: 'Japanese', direction: 'ltr', defaultRegion: 'ap-northeast', defaultTimezone: 'Asia/Tokyo', dateFormat: 'YYYY/MM/DD', currency: 'JPY' },
  zh: { name: 'Chinese', nativeName: 'Chinese', direction: 'ltr', defaultRegion: 'ap-southeast', defaultTimezone: 'Asia/Shanghai', dateFormat: 'YYYY-MM-DD', currency: 'CNY' },
  ko: { name: 'Korean', nativeName: 'Korean', direction: 'ltr', defaultRegion: 'ap-northeast', defaultTimezone: 'Asia/Seoul', dateFormat: 'YYYY.MM.DD', currency: 'KRW' },
  pt: { name: 'Portuguese', nativeName: 'Portugues', direction: 'ltr', defaultRegion: 'us-east', defaultTimezone: 'America/Sao_Paulo', dateFormat: 'DD/MM/YYYY', currency: 'BRL' },
  ar: { name: 'Arabic', nativeName: 'Arabic', direction: 'rtl', defaultRegion: 'eu-west', defaultTimezone: 'Asia/Dubai', dateFormat: 'DD/MM/YYYY', currency: 'AED' },
  hi: { name: 'Hindi', nativeName: 'Hindi', direction: 'ltr', defaultRegion: 'ap-southeast', defaultTimezone: 'Asia/Kolkata', dateFormat: 'DD-MM-YYYY', currency: 'INR' },
};

// Default translations (English)
const defaultTranslations: Record<string, Record<string, string>> = {
  common: {
    'app.name': 'Primus AI Platform',
    'nav.home': 'Home',
    'nav.dashboard': 'Dashboard',
    'nav.tools': 'AI Tools',
    'nav.pricing': 'Pricing',
    'nav.settings': 'Settings',
    'auth.login': 'Login',
    'auth.logout': 'Logout',
    'auth.register': 'Register',
    'button.submit': 'Submit',
    'button.cancel': 'Cancel',
    'button.save': 'Save',
    'button.delete': 'Delete',
    'error.generic': 'Something went wrong',
    'error.notFound': 'Not found',
    'error.unauthorized': 'Please login to continue',
    'success.saved': 'Changes saved successfully',
  },
  tools: {
    'text.title': 'Text Generator',
    'text.description': 'Generate high-quality text content',
    'image.title': 'Image Generator',
    'image.description': 'Create stunning images with AI',
    'code.title': 'Code Assistant',
    'code.description': 'Write, debug, and explain code',
  },
  pricing: {
    'free.name': 'Free',
    'starter.name': 'Starter',
    'professional.name': 'Professional',
    'enterprise.name': 'Enterprise',
    'credits.label': 'Credits',
    'perMonth': 'per month',
  },
};

// Localization Service
class LocalizationService {
  private translations: Map<string, TranslationSet> = new Map();
  private userLocales: Map<string, LocaleConfig> = new Map();

  constructor() {
    this.initializeTranslations();
  }

  private initializeTranslations(): void {
    // Initialize English translations
    Object.entries(defaultTranslations).forEach(([namespace, translations]) => {
      const key = `en:${namespace}`;
      this.translations.set(key, {
        language: 'en',
        namespace,
        translations,
        version: 1,
        updatedAt: new Date(),
      });
    });
  }

  // Regions
  listRegions(): RegionConfig[] {
    return regions;
  }

  getRegion(regionId: Region): RegionConfig | null {
    return regions.find(r => r.id === regionId) || null;
  }

  getOptimalRegion(countryCode: string): RegionConfig {
    // Find region that includes this country
    const region = regions.find(r => r.countries.includes(countryCode));
    return region || regions[0]; // Default to US East
  }

  // Languages
  listLanguages(): typeof languages {
    return languages;
  }

  getLanguageConfig(language: SupportedLanguage) {
    return languages[language] || languages.en;
  }

  // Locale
  async setUserLocale(userId: string, locale: Partial<LocaleConfig>): Promise<LocaleConfig> {
    const langConfig = this.getLanguageConfig(locale.language || 'en');
    
    const config: LocaleConfig = {
      language: locale.language || 'en',
      region: locale.region || langConfig.defaultRegion,
      timezone: locale.timezone || langConfig.defaultTimezone,
      dateFormat: locale.dateFormat || langConfig.dateFormat,
      timeFormat: locale.timeFormat || '24h',
      currency: locale.currency || langConfig.currency,
      numberFormat: locale.numberFormat || { decimal: '.', thousands: ',' },
    };

    this.userLocales.set(userId, config);
    return config;
  }

  async getUserLocale(userId: string): Promise<LocaleConfig> {
    return this.userLocales.get(userId) || {
      language: 'en',
      region: 'us-east',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '24h',
      currency: 'USD',
      numberFormat: { decimal: '.', thousands: ',' },
    };
  }

  // Translations
  async getTranslations(language: SupportedLanguage, namespace: string): Promise<Record<string, string>> {
    const key = `${language}:${namespace}`;
    const translations = this.translations.get(key);
    
    if (translations) {
      return translations.translations;
    }

    // Fall back to English
    const fallbackKey = `en:${namespace}`;
    const fallback = this.translations.get(fallbackKey);
    return fallback?.translations || {};
  }

  async addTranslations(params: {
    language: SupportedLanguage;
    namespace: string;
    translations: Record<string, string>;
  }): Promise<TranslationSet> {
    const key = `${params.language}:${params.namespace}`;
    const existing = this.translations.get(key);

    const translationSet: TranslationSet = {
      language: params.language,
      namespace: params.namespace,
      translations: {
        ...(existing?.translations || {}),
        ...params.translations,
      },
      version: (existing?.version || 0) + 1,
      updatedAt: new Date(),
    };

    this.translations.set(key, translationSet);
    return translationSet;
  }

  translate(key: string, translations: Record<string, string>, variables?: Record<string, string>): string {
    let text = translations[key] || key;
    
    if (variables) {
      Object.entries(variables).forEach(([varKey, value]) => {
        text = text.replace(`{{${varKey}}}`, value);
      });
    }

    return text;
  }

  // Formatting
  formatDate(date: Date, locale: LocaleConfig): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: locale.timezone,
    };
    return new Intl.DateTimeFormat(locale.language, options).format(date);
  }

  formatNumber(num: number, locale: LocaleConfig): string {
    return new Intl.NumberFormat(locale.language, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(num);
  }

  formatCurrency(amount: number, locale: LocaleConfig): string {
    return new Intl.NumberFormat(locale.language, {
      style: 'currency',
      currency: locale.currency,
    }).format(amount);
  }
}

// Export singleton
export const localizationService = new LocalizationService();

// Convenience exports
export function listRegions() {
  return localizationService.listRegions();
}

export function listLanguages() {
  return localizationService.listLanguages();
}

export async function getTranslations(language: SupportedLanguage, namespace: string) {
  return localizationService.getTranslations(language, namespace);
}










