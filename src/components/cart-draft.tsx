"use client";
import { useEffect, useRef, useState } from "react";
import { officialProductId } from "@/lib/catalog-identities";
export const DRAFT_KEY = "jana-encomenda-v1";
export const REFERENCE_DRAFT_KEY = "jana-selecao-cardapio-v1";
export type DraftSource = "live" | "reference";
export type Draft = {
  request_id: string;
  items: Record<string, number>;
  fulfillment: "pickup" | "delivery";
  address: string;
  desired_date: string;
  customer_phone: string;
};
export function useDraft(source: DraftSource = "live", availableProductIds: readonly string[] = []) {
  const storageKey = source === "reference" ? REFERENCE_DRAFT_KEY : DRAFT_KEY;
  const productKey = availableProductIds.join("|");
  const pendingMigration = useRef<Record<string, number> | null>(null);
  const [draft, setDraft] = useState<Draft>({
    request_id: "",
    items: {},
    fulfillment: "pickup",
    address: "",
    desired_date: "",
    customer_phone: "",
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
    if (source === "live" && productKey && (!restored?.items || Object.keys(restored.items).length === 0)) {
      try {
        const reference = JSON.parse(sessionStorage.getItem(REFERENCE_DRAFT_KEY) || "{}");
        const available = new Set(productKey.split("|"));
        const adopted: Record<string, number> = {};
        const moved: Record<string, number> = {};
        for (const [referenceId, quantity] of Object.entries(reference.items || {})) {
          const productId = officialProductId(referenceId);
          if (productId && available.has(productId) && typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0 && quantity <= 999) {
            adopted[productId] = quantity;
            moved[referenceId] = quantity;
          }
        }
        if (Object.keys(adopted).length) {
          restored = { ...reference, items: adopted, request_id: restored?.request_id };
          pendingMigration.current = moved;
        }
      } catch { /* Keep the live draft usable if the reference selection is invalid. */ }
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
      customer_phone: typeof restored?.customer_phone === "string" ? restored.customer_phone.slice(0, 40) : "",
    });
    setLoadedKey(storageKey);
  }, [storageKey, source, productKey]);
  useEffect(() => {
    if (ready)
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(draft));
        if (source === "live" && pendingMigration.current) {
          const reference = JSON.parse(sessionStorage.getItem(REFERENCE_DRAFT_KEY) || "{}");
          for (const [id, quantity] of Object.entries(pendingMigration.current)) {
            if (reference.items?.[id] === quantity) delete reference.items[id];
          }
          if (Object.keys(reference.items || {}).length) sessionStorage.setItem(REFERENCE_DRAFT_KEY, JSON.stringify(reference));
          else sessionStorage.removeItem(REFERENCE_DRAFT_KEY);
          pendingMigration.current = null;
        }
      } catch {
        /* Browsers can disable storage; the active page remains usable. */
      }
  }, [draft, ready, storageKey, source]);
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
