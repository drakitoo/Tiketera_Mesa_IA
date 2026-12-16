import { useEffect, useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { knowledgeService } from "../../services/knowledge";

export default function TicketKnowledgeContext({ ticket }) {
  const [articles, setArticles] = useState([]);
  const [source, setSource] = useState("local");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    knowledgeService.list().then((result) => {
      if (!active) return;
      const related = result.articles.filter((article) =>
        article.category === ticket.category || article.affectedSystem === ticket.affectedSystem,
      );
      setArticles(related.slice(0, 3));
      setSource(result.source);
      setError("");
    }).catch((loadError) => {
      if (active) setError(loadError.message || "No se pudieron consultar las referencias.");
    });
    return () => { active = false; };
  }, [ticket.category, ticket.affectedSystem]);

  return (
    <section className="panel knowledge-context-panel">
      <div className="panel-heading">
        <div><h2>Contexto de conocimiento</h2><p>Referencias para apoyar la revisión técnica</p></div>
        <BookOpen size={17} />
      </div>
      {error ? <p className="knowledge-context-empty" role="alert">{error}</p> : articles.length ? (
        <ul className="knowledge-context-list">
          {articles.map((article) => <li key={article.id}><strong>{article.title}</strong><span>{article.category} · {article.affectedSystem}</span></li>)}
        </ul>
      ) : <p className="knowledge-context-empty">No hay artículos relacionados con esta categoría o sistema.</p>}
      {source === "local" && <small className="knowledge-source-note">Referencias locales del navegador</small>}
      <Link to="/base-conocimientos" className="knowledge-context-link">Abrir base de conocimientos <ExternalLink size={14} /></Link>
    </section>
  );
}
