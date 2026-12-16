export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        <p className="welcome-kicker">{eyebrow}</p>
        <h2>{title}</h2>
        <p className="welcome-copy">{description}</p>
      </div>
      {action}
    </div>
  );
}
