import { cars } from "./cars";
import "./archive.css";

export default function Archive() {
  return (
    <section id="archive" className="archive" aria-labelledby="archive-title">
      <div className="archive-content">
        <header className="archive-heading">
          <p className="kicker"><i /> {cars[0].year} — {cars.at(-1).year}</p>
          <h2 id="archive-title">The collection.</h2>
        </header>
        <div className="archive-grid">
          {cars.map((car) => (
            <article key={car.id} className="archive-card" data-reveal>
              <figure className="archive-poster">
                <img src={car.image} alt={`Ferrari ${car.name}`} width={1200} height={800} loading="lazy" decoding="async" />
              </figure>
              <div className="archive-caption">
                <h3>{car.name}</h3>
                <p className="mono">{car.year} <span>{car.type}</span></p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
