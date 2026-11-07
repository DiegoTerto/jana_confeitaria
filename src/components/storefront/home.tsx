import { StorefrontCatalog, type StorefrontCatalogProps } from "./storefront-catalog";
import { Icon } from "./icon";
import styles from "./storefront.module.css";

export function StorefrontHome(props: StorefrontCatalogProps) {
  return (
    <div className={styles.home}>
      <section className={styles.hero} id="inicio" aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true" /> BOLOS ARTESANAIS, MOMENTOS ESPECIAIS</p>
          <h1 id="home-title">A vida pede<br />um pouco<br />mais de <em>doçura.</em></h1>
          <p>Para o café da tarde, a festa ou só porque sim.<br />Um bolo da Jana faz o momento acontecer.</p>
          <a className={styles.button} href="#cardapio">Encontre seu bolo favorito <Icon name="arrow" /></a>
          <span className={styles.heroFootnote}>Feito à mão <i aria-hidden="true">✦</i> Para compartilhar <i aria-hidden="true">✦</i> Com carinho</span>
        </div>
        <div className={styles.heroScene}>
          <div className={styles.photoArch}>
            <img src="/images/bolos/p11-6.webp" alt="Bolo de merengue da Jana, com morangos e raspas de chocolate branco" width="600" height="680" fetchPriority="high" />
          </div>
          <div className={styles.stamp}>DA NOSSA COZINHA<Icon name="heart" /><span>PARA A SUA MESA</span></div>
          <a className={styles.heroLabel} href="#cardapio"><span>Um encontro de limão,<br /><b>merengue e morangos.</b></span><span aria-hidden="true">↗</span></a>
          <span className={styles.sparkle} aria-hidden="true">✳</span>
        </div>
      </section>
      <div className={styles.ribbon} aria-hidden="true"><span>UM BOLO, MUITAS MEMÓRIAS</span><i>✦</i><span>INGREDIENTES QUE ENCANTAM</span><i>✦</i><span>FEITO COM CARINHO PELA JANA</span><i>✦</i><span>DOÇURA PARA COMPARTILHAR</span></div>
      <StorefrontCatalog {...props} />
      <section className={styles.about} id="sobre" aria-labelledby="about-title">
        <div className={styles.aboutPhoto}><img src="/images/bolos/p11-3.webp" alt="Bolo Chalote com cobertura de chocolate e brigadeiros da Jana" width="600" height="600" loading="lazy" /><span>feito à mão.<br /><em>feito com carinho.</em></span></div>
        <div><p className={styles.eyebrow}>DA COZINHA DA JANA</p><h2 id="about-title">Tem afeto em<br />cada <em>pedacinho.</em></h2><p>Um bolo no centro da mesa, um café passado na hora e uma boa conversa. São os pequenos encontros que deixam a vida mais gostosa.</p><p>Na Jana, a confeitaria é feita de camadas, sabores e cuidado. Dos bolos caseiros às coberturas trufadas, encontre um carinho para compartilhar.</p><a className={styles.textLink} href="#cardapio">Encontre o seu favorito <Icon name="arrow" /></a></div>
      </section>
      <section id="como-pedir" className={styles.how} aria-labelledby="how-title">
        <div className={styles.sectionTitle}><div><p className={styles.eyebrow}>DO SEU JEITO, COM NOSSO CARINHO</p><h2 id="how-title">Seu próximo doce encontro.</h2></div><Icon name="heart" /></div>
        <div className={styles.steps}>
          {[
            ["01", "Escolha seus sabores", "Explore o cardápio e monte sua seleção de bolos."],
            ["02", "Combine os detalhes", "A Jana confirma disponibilidade, data e valor da sua encomenda."],
            ["03", "Receba esse carinho", "Escolha retirada ou entrega e prepare a mesa."],
          ].map(([number, title, description]) => <div key={number}><span aria-hidden="true">{number}</span><h3>{title}</h3><p>{description}</p></div>)}
        </div>
        <aside className={styles.paymentNote}><strong>Você não paga ao enviar a solicitação.</strong><p>A Jana analisa sua encomenda, combina os detalhes com você e só depois confirma o valor e envia a cobrança PIX.</p></aside>
      </section>
    </div>
  );
}
