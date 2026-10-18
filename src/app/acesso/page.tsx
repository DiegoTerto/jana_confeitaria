import Link from "next/link";
export default function Access() {
  return (
    <section>
      <h1>Acesso aos pedidos</h1>
      <p>
        O acesso de clientes ainda está indisponível. A integração de acesso
        pelo WhatsApp será disponibilizada em uma próxima etapa.
      </p>
      <p>Sua encomenda fica preservada neste navegador ao voltar.</p>
      <Link href="/carrinho">Voltar para minha encomenda</Link>
    </section>
  );
}
