export default function SectionHeading({
  label,
  title,
  accent,
  subtitle,
}: {
  label?: string;
  title: string;
  accent?: string;
  subtitle?: string;
}) {
  return (
    <div className="section-heading">
      {label ? <span className="section-label">{label}</span> : null}
      <h2>
        {title} {accent ? <span className="accent">{accent}</span> : null}
      </h2>
      {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
    </div>
  );
}
