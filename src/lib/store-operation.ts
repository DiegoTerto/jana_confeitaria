import "server-only";
import { hasSupabase, supabaseServer } from "./supabase/server";
import type { OpeningHours } from "./operation";
export type Operation = { delivery_fee_cents: number; hours: OpeningHours[] };
export async function loadOperation(
  client?: Awaited<ReturnType<typeof supabaseServer>>,
): Promise<Operation | null> {
  if (!hasSupabase()) return null;
  const db = client ?? (await supabaseServer());
  const [
    { data: settings, error: settingsError },
    { data: hours, error: hoursError },
  ] = await Promise.all([
    db.from("settings").select("delivery_fee_cents").eq("id", true).single(),
    db.from("opening_hours").select("*").order("weekday"),
  ]);
  return settingsError || hoursError || !settings || hours?.length !== 7
    ? null
    : {
        delivery_fee_cents: settings.delivery_fee_cents,
        hours: hours as OpeningHours[],
      };
}
