import { requireCustomer } from '@/lib/auth';
import { ORDER_STATUS, displayDate, type Order } from '@/lib/orders';
import { money } from '@/lib/operation';
import { ClearSentDraft } from '@/components/cart-draft';
import Link from 'next/link';
export const dynamic = 'force-dynamic';
export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ enviado?: string }> }) {
 const { db,user } = await requireCustomer();
 const { data,error } = await db.from('orders').select('*,order_items(*)').eq('user_id',user.id).order('created_at',{ ascending:false });
 const { enviado } = await searchParams;
 const orders = (data || []) as Order[];
 const sent = orders.find(order => order.id === enviado);
 return <section><h1>Meus pedidos</h1>{sent && <><ClearSentDraft requestId={sent.request_id}/><p role="status" className="success">Solicitação enviada. A Jana vai analisar sua encomenda.</p></>}{error ? <p role="alert">Não foi possível carregar seus pedidos. Tente novamente.</p> : orders.length === 0 ? <p>Você ainda não enviou nenhuma solicitação.</p> : orders.map(order => <article className="order-card" key={order.id}><h2>Pedido {order.id.slice(0,8)}</h2><p className="order-status">{ORDER_STATUS[order.status]}</p><p>Data desejada: {displayDate(order.desired_date)}</p><p>Modalidade: {order.fulfillment === 'delivery' ? 'Entrega' : 'Retirada'}</p>{order.address && <p>Endereço: {order.address}</p>}<ul>{order.order_items.map(item => <li key={item.id}>{item.quantity} × {item.product_name} · {money(item.unit_price_cents*item.quantity)}</li>)}</ul><p>Estimativa no envio: {money(order.estimated_total_cents)}</p><p>Taxa de entrega estimada: {money(order.delivery_fee_cents)}</p>{order.final_total_cents !== null && <strong>Valor final: {money(order.final_total_cents)}</strong>}{order.status === 'analysis' && <p>A solicitação está em análise. Nenhuma cobrança foi iniciada.</p>}</article>)}<Link href="/">Voltar ao catálogo</Link></section>;
}
