import "./heritage.css";

export default function Heritage() {
  return (
    <>
      <section id="design" className="heritage heritage-arrival" aria-labelledby="heritage-title" data-heritage-arrival>
        <div className="heritage-spread heritage-lead">
          <div className="heritage-intro" data-reveal>
            <img className="heritage-shield" src="/images/ferrari-shield.webp" alt="Ferrari" width={100} height={144} loading="lazy" />
            <h2 id="heritage-title">A dream made real.</h2>
            <p>LaFerrari brings a naturally aspirated V12 and Ferrari’s HY-KERS system together in a carbon-fibre chassis built around the driver.</p>
            <a className="heritage-action" href="#archive">Explore the collection <span aria-hidden="true">↗</span></a>
            <dl className="heritage-specs" aria-label="LaFerrari highlights">
              <div><dt>Combined power</dt><dd>963 <small>CV</small></dd></div>
              <div><dt>0–100 km/h</dt><dd>&lt;3 <small>sec</small></dd></div>
              <div><dt>Top speed</dt><dd>&gt;350 <small>km/h</small></dd></div>
            </dl>
          </div>
          <figure className="heritage-detail" data-reveal>
            <img src="/images/heritage-front-quarter.webp" alt="Red LaFerrari photographed from above at a front three-quarter angle" width={1536} height={1024} loading="lazy" decoding="async" />
          </figure>
          <figure className="heritage-performance-photo" data-reveal>
            <img src="/images/heritage-front-view.webp" alt="Red LaFerrari facing forward inside a dark garage" width={1440} height={960} loading="lazy" decoding="async" />
          </figure>
          <div className="heritage-categories">
            <header className="heritage-performance-copy" data-reveal>
              <h3>Ferrari performance</h3>
              <p>At Ferrari, road cars and racing cars share an obsession with airflow, response and precision.</p>
            </header>
            <article data-reveal>
              <h4>Road cars</h4>
              <p>LaFerrari pairs hybrid power with active aerodynamics. Ferrari Roma takes a different route, with a front-mid-mounted V8 and room for longer drives.</p>
            </article>
            <article data-reveal>
              <h4>Track-focused models</h4>
              <p>The 488 Pista uses a twin-turbo V8 and an S-duct developed from Ferrari’s racing experience.</p>
            </article>
            <article data-reveal>
              <h4>Formula 1</h4>
              <p>Scuderia Ferrari develops each single-seater around the demands of the circuit, from braking stability to aerodynamic balance through fast corners.</p>
            </article>
          </div>
        </div>
      </section>
      <section id="aperta" className="heritage heritage-aperta" aria-labelledby="aperta-title" data-heritage-arrival>
        <figure className="heritage-profile">
          <img src="/images/heritage-aperta-profile.webp" alt="A red LaFerrari Aperta in full side profile against a white studio backdrop" width={1774} height={887} loading="lazy" decoding="async" data-scroll-exit />
          <figcaption id="aperta-title">LaFerrari Aperta</figcaption>
        </figure>
      </section>
    </>
  );
}
