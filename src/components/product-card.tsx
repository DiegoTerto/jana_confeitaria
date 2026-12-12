import Image from "next/image";
import { money, whatsappLink, type MenuItem } from "@/lib/store";
import { Arrow, Star } from "./icons";

const sizes = {
  feature: "(max-width: 720px) 92vw, (max-width: 1100px) 46vw, 540px",
  grid: "(max-width: 560px) 46vw, (max-width: 900px) 46vw, (max-width: 1200px) 31vw, 290px",
  compact: "(max-width: 560px) 46vw, (max-width: 900px) 31vw, 230px",
};

export function ProductCard({
  item,
  section,
  variant = "grid",
  orderMessage,
}: {
  item: MenuItem;
  section: string;
  variant?: "grid" | "feature" | "compact";
  /** Início da mensagem do WhatsApp; o nome do produto é acrescentado. */
  orderMessage: string;
}) {
  const [main, ...rest] = item.prices;
  return (
    <article className={`product product--${variant}`}>
      <div className="product__photo">
        <Image
          src={item.photo}
          alt={`${section}: ${item.name}`}
          fill
          sizes={sizes[variant]}
        />
        {item.isNew && (
          <span className="badge">
            <Star className="badge__star" /> Novidade
          </span>
        )}
      </div>
      <div className="product__body">
        <h3 className="product__name">{item.name}</h3>
        {item.detail && <p className="product__detail">{item.detail}</p>}
        {item.description && (
          <p className="product__description">{item.description}</p>
        )}
        {item.options && (
          <div className="product__options-wrap">
            <p className="product__options-label">
              {item.optionsLabel || "Sabores disponíveis"}
            </p>
            <ul className="product__options">
              {item.options.map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="product__footer">
          <div className="prices">
            <p className="price-main">
              {money(main.cents)}
              {main.label && <span> por {main.label}</span>}
            </p>
            {rest.map((price) => (
              <p className="price-alt" key={price.label}>
                {money(price.cents)} cada, {price.label}
              </p>
            ))}
          </div>
          <a
            className="product__order"
            href={whatsappLink(`${orderMessage} ${section} · ${item.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Encomendar ${item.name} (${section}) pelo WhatsApp`}
          >
            Encomendar <Arrow className="arrow" />
          </a>
        </div>
      </div>
    </article>
  );
}
