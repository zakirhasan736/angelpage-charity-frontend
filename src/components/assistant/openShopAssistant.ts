/** Open the shopping assistant from anywhere, optionally with a question and product. */
export type AssistantOpenDetail = { prompt?: string; productId?: string };

export const ASSISTANT_EVENT = 'ap:open-assistant';

export function openShopAssistant(detail: AssistantOpenDetail = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<AssistantOpenDetail>(ASSISTANT_EVENT, { detail })
  );
}
