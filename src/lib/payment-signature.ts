import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
export function authenticWebhook(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("data.id");
  const header = request.headers.get("x-signature");
  const requestId = request.headers.get("x-request-id");
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (
    !id ||
    !/^[a-zA-Z0-9_-]{1,80}$/.test(id) ||
    url.searchParams.getAll("data.id").length !== 1 ||
    !header ||
    !requestId ||
    !secret
  )
    return null;
  const parts = header.split(",").map((part) => part.trim().split("="));
  if (
    parts.some((part) => part.length !== 2) ||
    parts.filter(([key]) => key === "ts").length !== 1 ||
    parts.filter(([key]) => key === "v1").length !== 1
  )
    return null;
  const ts = parts.find(([key]) => key === "ts")?.[1];
  const signature = parts.find(([key]) => key === "v1")?.[1];
  if (
    !ts ||
    !/^\d{1,20}$/.test(ts) ||
    !signature ||
    !/^[a-fA-F0-9]{64}$/.test(signature)
  )
    return null;
  const manifest = `id:${id.toLowerCase()};request-id:${requestId};ts:${ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex")) ? id : null;
}
