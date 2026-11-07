"use client";
import { useEffect, useState } from "react";
export const DRAFT_KEY = "jana-encomenda-v1";
export const REFERENCE_DRAFT_KEY = "jana-selecao-cardapio-v1";
export type DraftSource = "live" | "reference";
export type Draft = {
  request_id: string;
  items: Record<string, number>;
  fulfillment: "pickup" | "delivery";
  address: string;
  desired_date: string;
};
export function useDraft(source: DraftSource = "live") {
  const storageKey = source === "reference" ? REFERENCE_DRAFT_KEY : DRAFT_KEY;
  const [draft, setDraft] = useState<Draft>({
    request_id: "",
    items: {},
    fulfillment: "pickup",
    address: "",
    desired_date: "",
  });
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const ready = loadedKey === storageKey;
  useEffect(() => {
    let restored: Partial<Draft> = {};
    try {
      restored = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
    } catch {
      /* An invalid browser draft is replaced. */
    }
    const items: Record<string, number> = {};
    if (restored?.items && typeof restored.items === "object")
      for (const [id, quantity] of Object.entries(restored.items))
        if (
          (source === "reference" ? /^official-[1-9]\d*$/.test(id) : /^[0-9a-f-]{36}$/i.test(id)) &&
          Number.isInteger(quantity) &&
          quantity > 0 &&
          quantity <= 999
        )
          items[id] = quantity;
    setDraft({
      request_id:
        typeof restored?.request_id === "string" &&
        /^[0-9a-f-]{36}$/i.test(restored.request_id)
          ? restored.request_id
          : crypto.randomUUID(),
      items,
      fulfillment: restored?.fulfillment === "delivery" ? "delivery" : "pickup",
      address:
        typeof restored?.address === "string"
          ? restored.address.slice(0, 1000)
          : "",
      desired_date:
        typeof restored?.desired_date === "string" ? restored.desired_date : "",
    });
    setLoadedKey(storageKey);
  }, [storageKey, source]);
  useEffect(() => {
    if (ready)
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(draft));
      } catch {
        /* Browsers can disable storage; the active page remains usable. */
      }
  }, [draft, ready, storageKey]);
  return { draft, setDraft, ready };
}
export function ClearSentDraft({ requestId }: { requestId: string }) {
  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}");
      if (draft.request_id === requestId) sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
  }, [requestId]);
  return null;
}
