export type PageId =
  | 'landing'
  | 'about'
  | 'pricing'
  | 'checkout'
  | 'subscription'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'privacy'
  | 'terms'
  | 'newchat'
  | 'profile'
  | 'settings'
  | 'history'
  | 'imagestudio'
  | 'videostudio'
  | 'slides'
  | 'websites'
  | 'experts'
  | 'projects'
  | 'library'
  | 'compare'
  | 'admin';

export type PlanId = 'free' | 'starter' | 'basic' | 'pro' | 'premium';

export type SettingsTabId =
  | 'general'
  | 'ai_preferences'
  | 'memory'
  | 'subscription'
  | 'tokens_usage'
  | 'refer_earn'
  | 'profile'
  | 'privacy_security'
  | 'notifications'
  | 'connected_accounts';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  role: 'user' | 'admin';
  status: string;
  phone_code: string;
  phone: string;
  country: string;
  avatar_url: string;
  plan: PlanId;
  subscription_status?: string;
  free_messages_allowed?: number;
  free_messages_used?: number;
  token_allowance?: number | null;
  tokens_used?: number;
  referral_code: string;
  created_at: string;
  lastLoginAt?: string;
}

export interface UserSettings {
  user_id: string;
  language: 'en' | 'hi' | 'bn' | 'ne';
  appearance: 'system' | 'light' | 'dark';
  accent_color: string;
  font_family: string;
  read_aloud_voice: 'female' | 'male';
  compact_sidebar: number;
  show_model_labels: number;
  reduce_animation: number;
  default_landing_page: PageId;
  default_chat_model: string;
  enter_to_send: number;
  auto_save: number;
  memory_enabled: number;
  notifications_json: string;
  ai_preferences_json: string;
}

export interface UsageSummary {
  messagesUsed: number;
  messageLimit: number | null;
  messagesRemaining: number | null;
  freeMessagesAllowed: number;
  freeMessagesUsed: number;
  tokensUsed: number;
  tokenLimit: number | null;
  tokensRemaining: number | null;
  planName: string;
  planId: PlanId;
  subscriptionStatus?: string;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
}

export interface BudgetStatus {
  zeroCostMode: boolean;
  allowPaidCalls: boolean;
  hasGeminiKey: boolean;
  hasOpenRouterKey: boolean;
  openRouterBaseUrl: string;
}

export interface ProviderItem {
  id: string;
  name: string;
  gateway: string;
  logo_path: string;
  enabled: number;
  priority: number;
  base_url: string;
}

export interface AIModelItem {
  id: string;
  provider: string;
  provider_key: string;
  gateway: string;
  display_name: string;
  model_id: string;
  api_type: 'chat' | 'decisions' | 'image' | 'video';
  cost_class: 'free_verified' | 'free_candidate' | 'paid';
  capabilities: string[];
  categories: string[];
  description: string;
  enabled: boolean;
  premium: boolean;
  priority: number;
  max_output_tokens: number;
  input_cost: number | null;
  output_cost: number | null;
  pricing_verified_at: string | null;
  locked_reason: string;
}

export interface ConversationItem {
  id: string;
  user_id: string;
  project_id: string | null;
  expert_id: string | null;
  title: string;
  model_id: string;
  pinned: number;
  favourite?: boolean;
  archived?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatAttachment {
  name: string;
  mimeType: string;
  dataBase64?: string;
  textContent?: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  model_id?: string;
  provider?: string;
  attachments?: ChatAttachment[];
  tokens_in?: number | null;
  tokens_out?: number | null;
  usage_reported?: boolean;
  latency_ms?: number;
  feedback?: '' | 'up' | 'down';
  created_at: string;
}

export interface ProjectItem {
  id: string;
  user_id: string;
  name: string;
  instructions: string;
  use_account_memory: number;
  archived: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectFileItem {
  id: string;
  project_id: string;
  name: string;
  mime_type: string;
  size_bytes: number;
  text_extract: string;
  created_at: string;
}

export interface LibraryItem {
  id: string;
  user_id: string;
  type: 'image' | 'file' | 'video' | 'document' | 'presentation' | 'website';
  title: string;
  content: Record<string, unknown>;
  preview_url: string;
  favourite: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomExpertItem {
  id: string;
  user_id: string;
  name: string;
  category: string;
  description: string;
  instructions: string;
  model_id: string;
  avatar_color: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlanItem {
  id: string;
  name: string;
  description?: string;
  currency?: string;
  billing_interval?: string;
  monthly_price: number | null;
  yearly_price: number | null;
  message_limit: number | null;
  token_limit: number | null;
  model_entitlements?: string[];
  features: string[];
  active?: boolean;
  admin_configured?: boolean;
}

export interface StripeReadiness {
  eligible: boolean;
  hasSecretKey: boolean;
  hasPublishableKey: boolean;
  hasWebhookSecret: boolean;
  livePaymentsEnabled: boolean;
  supportedCurrencies: string[];
  supportedPaymentMethods: string[];
  reason: string;
}

export interface PromoValidation {
  valid: boolean;
  code: string;
  discountType?: 'percent' | 'fixed';
  discountAmount?: number;
  discountComputed?: number;
  message: string;
}

export interface CheckoutSummary {
  plan: {
    id: string;
    name: string;
    description: string;
    features: string[];
    model_entitlements: string[];
  };
  currency: string;
  billingInterval: 'monthly' | 'yearly';
  priceConfigured: boolean;
  subtotal: number | null;
  discount: number;
  totalDue: number | null;
  promo: PromoValidation | null;
  stripeReadiness: StripeReadiness;
}

export interface SubscriptionRecord {
  id: string;
  user_id: string;
  plan_id: string;
  provider: string;
  billing_interval: string;
  status: string;
  start_date: string | null;
  renewal_date: string | null;
  cancel_at_period_end: number;
  created_at: string;
  updated_at: string;
  user_email?: string;
  user_name?: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  plan_id: string;
  provider: string;
  provider_payment_id: string;
  amount: number;
  currency: string;
  status: string;
  promo_code: string;
  created_at: string;
  user_email?: string;
  user_name?: string;
}

export interface PromotionItem {
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_amount: number;
  currency: string;
  start_date: string | null;
  expires_date: string | null;
  usage_limit: number | null;
  times_used: number;
  eligible_plans: string[];
  active: boolean;
  created_at: string;
}

export interface UsageHistoryRow {
  id: string;
  request_id?: string | null;
  model_id: string;
  provider: string;
  gateway?: string;
  tokens_in: number | null;
  tokens_out: number | null;
  total_tokens?: number | null;
  usage_reported?: number | boolean;
  message_counted?: number | boolean;
  reported_cost?: number;
  status: string;
  created_at: string;
}
