import React from 'react';

const LOGO_MAP: Record<string, string> = {
  auto: '/assets/aistudio/AuraAI_a29c2793.png',
  google: '/assets/logos/google-gemini.svg',
  openai: '/assets/logos/openai.svg',
  anthropic: '/assets/logos/anthropic.svg',
  xai: '/assets/logos/xai.svg',
  mistral: '/assets/logos/mistral.svg',
  deepseek: '/assets/aistudio/deepseek.jpg_44b1ee6d.webp',
  qwen: '/assets/aistudio/color__1__2efdece7.png',
  nvidia: '/assets/aistudio/color_de64a22f.png',
  perplexity: '/assets/aistudio/perplexity-ai-icon-black-logo-png_seeklogo-611679_25b0d523.png',
  kimi: '/assets/aistudio/images_ab166c82.png',
};

export function ProviderLogo({
  providerKey,
  size = 18,
  className = '',
}: {
  providerKey: string;
  size?: number;
  className?: string;
}) {
  const key = providerKey.toLowerCase();
  const src = LOGO_MAP[key] || '/assets/aistudio/AuraAI_a29c2793.png';

  return (
    <img
      src={src}
      alt={providerKey}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      style={{ width: size, height: size }}
      className={`shrink-0 object-contain rounded-sm ${key === 'openai' || key === 'xai' || key === 'perplexity' ? 'dark:invert' : ''} ${className}`}
    />
  );
}
