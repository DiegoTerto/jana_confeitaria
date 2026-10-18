import { loadOperation } from "@/lib/store-operation";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireAdmin } from "@/lib/auth";
import { WEEKDAYS } from "@/lib/operation";
import { saveOperation } from "./actions";
import { logout } from "../login/actions";
export default async function Operation({
  searchParams,
}: {
  searchParams: Promise<{ salvo?: string; erro?: string }>;
}) {
  const { db } = await requireAdmin();
  const operation = await loadOperation(db);
  if (!operation)
    return (
      <section>
        <AdminNavigation />
        <h1>Configurações da operação</h1>
        <p role="alert">
          Não foi possível carregar a operação. Verifique as migrations do
          Supabase.
        </p>
      </section>
    );
  const { salvo, erro } = await searchParams;
  return (
    <section>
      <AdminNavigation />
      <h1>Configurações da operação</h1>
      <p>
        A antecedência mínima é de dois dias de calendário no fuso de São Paulo.
      </p>
      {salvo && (
        <p role="status" className="success">
          Configurações salvas.
        </p>
      )}
      {erro && (
        <p role="alert">
          {erro === "validacao"
            ? "Informe uma taxa válida e horários de abertura anteriores aos de fechamento."
            : "Não foi possível salvar as configurações."}
        </p>
      )}
      <form action={saveOperation}>
        <label>
          Taxa de entrega (R$)
          <input
            name="delivery_fee"
            inputMode="decimal"
            defaultValue={(operation.delivery_fee_cents / 100).toFixed(2)}
            required
          />
        </label>
        <p>A taxa se aplica somente à entrega. Retirada não recebe taxa.</p>
        <h2>Agenda semanal</h2>
        {operation.hours.map((day) => (
          <div className="schedule" key={day.weekday}>
            <label className="open">
              <input
                type="checkbox"
                name={`open_${day.weekday}`}
                defaultChecked={day.is_open}
              />
              {WEEKDAYS[day.weekday]} aberto
            </label>
            <label>
              Abertura — {WEEKDAYS[day.weekday]}
              <input
                type="time"
                name={`start_${day.weekday}`}
                defaultValue={day.opens_at.slice(0, 5)}
                required
              />
            </label>
            <label>
              Fechamento — {WEEKDAYS[day.weekday]}
              <input
                type="time"
                name={`end_${day.weekday}`}
                defaultValue={day.closes_at.slice(0, 5)}
                required
              />
            </label>
          </div>
        ))}
        <button>Salvar configurações</button>
      </form>
      <hr />
      <form action={logout}>
        <button>Sair do painel</button>
      </form>
    </section>
  );
}

export const dynamic = "force-dynamic";
