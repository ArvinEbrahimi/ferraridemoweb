import "./masthead.css";

const wings = [
  [["racing", "Racing"], ["design", "Heritage"]],
  [["performance", "Specs"], ["archive", "Archive"]],
];

export default function Masthead({ activeSection }) {
  return (
    <header className="masthead">
      <nav className="ignition-nav" aria-label="Main navigation">
        <a className="ignition-shield" href="#top" aria-label="Ferrari home">
          <img src="/images/ferrari-shield.webp" alt="" width={100} height={144} fetchPriority="high" />
        </a>
        {wings.map((links, index) => (
          <div className={index === 0 ? "ignition-wing ignition-wing-left" : "ignition-wing ignition-wing-right"} key={links[0][0]}>
            {links.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined}>
                {label}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="reading-progress" aria-hidden="true" />
    </header>
  );
}
