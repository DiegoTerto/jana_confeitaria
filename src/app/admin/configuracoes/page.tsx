import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { WEEKDAYS, type OpeningHours } from '@/lib/operation';
import { saveOperation } from './actions';
import { logout } from '../login/actions';
export default async function Operation({ searchParams }: { searchParams: Promise<{ salvo?: string; erro?: string }> }) {
 const { db } = await requireAdmin();
 const [{ data: settings, error: settingsError }, { data: hours, error: hoursError }] = await Promise.all([db.from('settings').select('*').eq('id', true).single(), db.from('opening_hours').select('*').order('weekday')]);
 if (settingsError || hoursError || !settings || hours?.length !== 7) return <section><nav aria-label="Painel"><Link href="/admin/configuracoes">Configurações</Link><Link href="/admin/produtos">Produtos</Link><Link href="/admin/pedidos">Pedidos</Link></nav><h1>Configurações da operação</h1><p role="alert">Não foi possível carregar a operação. Verifique as migrations do Supabase.</p></section>;
 const { salvo, erro } = await searchParams;
 return <section><nav aria-label="Painel"><Link href="/admin/configuracoes">Configurações</Link><Link href="/admin/produtos">Produtos</Link><Link href="/admin/pedidos">Pedidos</Link></nav><h1>Configurações da operação</h1><p>A antecedência mínima é de dois dias de calendário no fuso de São Paulo.</p>{salvo && <p role="status" className="success">Configurações salvas.</p>}{erro && <p role="alert">{erro === 'validacao' ? 'Informe uma taxa válida e horários de abertura anteriores aos de fechamento.' : 'Não foi possível salvar as configurações.'}</p>}<form action={saveOperation}><label>Taxa de entrega (R$)<input name="delivery_fee" inputMode="decimal" defaultValue={(settings.delivery_fee_cents / 100).toFixed(2)} required /></label><p>A taxa se aplica somente à entrega. Retirada não recebe taxa.</p><h2>Agenda semanal</h2>{(hours as OpeningHours[]).map(day => <div className="schedule" key={day.weekday}><label className="open"><input type="checkbox" name={`open_${day.weekday}`} defaultChecked={day.is_open}/>{WEEKDAYS[day.weekday]} aberto</label><label>Abertura — {WEEKDAYS[day.weekday]}<input type="time" name={`start_${day.weekday}`} defaultValue={day.opens_at.slice(0,5)} required /></label><label>Fechamento — {WEEKDAYS[day.weekday]}<input type="time" name={`end_${day.weekday}`} defaultValue={day.closes_at.slice(0,5)} required /></label></div>)}<button>Salvar configurações</button></form><hr/><form action={logout}><button>Sair do painel</button></form></section>;
}

export const dynamic = 'force-dynamic';
