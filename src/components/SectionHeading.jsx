export function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span className="section-number">{number}</span>
      <span className="section-label-line" />
      <span>{children}</span>
    </div>
  );
}

export function SectionTitle({ id, eyebrow, title, note }) {
  return (
    <div className="section-title-wrap" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <div className="section-title-row">
        <h2 id={id}>{title}</h2>
        {note && <p className="section-note">{note}</p>}
      </div>
    </div>
  );
}
