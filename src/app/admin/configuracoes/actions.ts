"use server";
import { requireAdmin } from "@/lib/auth";
import { centsFromInput } from "@/lib/operation";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
export async function saveOperation(form: FormData) {
  const { db } = await requireAdmin();
  const fee = centsFromInput(String(form.get("delivery_fee") || ""));
  const hours = Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    is_open: form.get(`open_${weekday}`) === "on",
    opens_at: String(form.get(`start_${weekday}`) || ""),
    closes_at: String(form.get(`end_${weekday}`) || ""),
  }));
  if (
    fee === null ||
    hours.some(
      (day) =>
        !/^\d{2}:\d{2}$/.test(day.opens_at) ||
        !/^\d{2}:\d{2}$/.test(day.closes_at) ||
        day.opens_at >= day.closes_at,
    )
  )
    redirect("/admin/configuracoes?erro=validacao");
  const { error } = await db.rpc("save_operation", {
    p_fee: fee,
    p_hours: hours,
  });
  if (error) redirect("/admin/configuracoes?erro=salvar");
  revalidatePath("/admin/configuracoes");
  redirect("/admin/configuracoes?salvo=1");
}
