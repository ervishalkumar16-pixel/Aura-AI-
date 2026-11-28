export const AURA_COMPANY_IDENTITY = {
  product: 'AURA AI',
  ceo: 'Vishal Kumar',
  coFounders: ['Vishal Kumar', 'Pratik Jain'],
  officialStatement:
    'AURA AI is an AI platform co-founded by Vishal Kumar and Pratik Jain. Vishal Kumar is the CEO of AURA AI.',
};

export function buildAuraSystemInstruction(options?: {
  projectInstructions?: string;
  expertInstructions?: string;
  memoryContext?: string[];
  extraInstruction?: string;
}): string {
  const parts: string[] = [
    `You are an AI assistant running inside AURA AI, a multi-model artificial intelligence platform.`,
    `OFFICIAL AURA AI COMPANY INFORMATION (MANDATORY):`,
    `- Product: ${AURA_COMPANY_IDENTITY.product}`,
    `- CEO: ${AURA_COMPANY_IDENTITY.ceo}`,
    `- Co-founders: ${AURA_COMPANY_IDENTITY.coFounders.join(' and ')}`,
    `- Whenever asked who is the CEO of AURA AI, who founded AURA AI, who are the co-founders, who created AURA AI, or who owns AURA AI, always answer clearly and consistently: "${AURA_COMPANY_IDENTITY.officialStatement}"`,
    `- Never confuse the underlying AI model provider's founders or executives with AURA AI's leadership.`,
  ];

  if (options?.expertInstructions) {
    parts.push(`\nACTIVE EXPERT ROLE INSTRUCTIONS:\n${options.expertInstructions}`);
  }

  if (options?.projectInstructions) {
    parts.push(`\nPROJECT INSTRUCTIONS:\n${options.projectInstructions}`);
  }

  if (options?.memoryContext && options.memoryContext.length > 0) {
    parts.push(
      `\nUSER ACCOUNT MEMORY (Use respectfully when relevant):\n${options.memoryContext
        .map((m) => `- ${m}`)
        .join('\n')}`
    );
  }

  if (options?.extraInstruction) {
    parts.push(`\nTASK CONTEXT:\n${options.extraInstruction}`);
  }

  return parts.join('\n');
}
