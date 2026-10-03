import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { ORDER_STATUS, displayDate, type Order } from '@/lib/orders';
import { money } from '@/lib/operation';
export const dynamic = 'force-dynamic';
export default async function AdminOrders() {
 const { db } = await requireAdmin();
 const { data, error } = await db.from('orders').select('*').order('created_at', { ascending: false });
 return <section><nav aria-label="Painel"><Link href="/admin/configuracoes">Configurações</Link><Link href="/admin/produtos">Produtos</Link><Link href="/admin/pedidos">Pedidos</Link></nav><h1>Pedidos</h1><p>Analise a solicitação e combine os detalhes diretamente com o cliente.</p>{error ? <p role="alert">Não foi possível carregar os pedidos.</p> : !data?.length ? <p>Ainda não há solicitações.</p> : (data as Order[]).map(order => <article className="order-card" key={order.id}><h2>Pedido {order.id.slice(0,8)}</h2><p>{ORDER_STATUS[order.status]} · {displayDate(order.desired_date)}</p><p>Contato: {order.customer_phone}</p><p>{order.final_total_cents !== null ? 'Valor final' : 'Estimativa original'}: {money(order.final_total_cents ?? order.estimated_total_cents)}</p><Link href={`/admin/pedidos/${order.id}`} aria-label={`Abrir Pedido ${order.id.slice(0,8)}`}>Abrir pedido</Link></article>)}</section>;
}
