import { useEffect, useMemo, useState } from "react";
import { BookOpen, FilePlus2, Pencil, Search, X } from "lucide-react";
import DataSourceNotice from "../components/DataSourceNotice";
import PageHeader from "../components/PageHeader";
import { getApiErrorMessage } from "../services/api";
import { knowledgeService } from "../services/knowledge";
import { readSettings } from "../services/settings";
import { catalogs } from "../types/models";

const emptyArticle = {
  id: "",
  title: "",
  content: "",
  category: catalogs.categories[0],
  affectedSystem: catalogs.affectedSystems[0],
  author: "Equipo de soporte",
  tags: [],
};

function formatUpdated(value) {
  return new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(new Date(value));
}

export default function KnowledgeBase() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(catalogs.categories);
  const [selectedId, setSelectedId] = useState("");
  const [source, setSource] = useState("local");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(emptyArticle);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadArticles() {
    setLoading(true);
    setError("");
    try {
      const result = await knowledgeService.list();
      setArticles(result.articles);
      setSource(result.source);
      setSelectedId((current) => result.articles.some((article) => article.id === current) ? current : result.articles[0]?.id || "");
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadArticles(); }, []);
  useEffect(() => {
    try {
      setCategories(readSettings().categories);
    } catch (settingsError) {
      setError(settingsError.message || "No se pudieron cargar las categorías configuradas.");
    }
  }, []);

  const visibleArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return articles.filter((article) =>
      (!categoryFilter || article.category === categoryFilter) &&
      (!normalizedQuery || `${article.title} ${article.content} ${article.category} ${article.affectedSystem} ${(article.tags ?? []).join(" ")}`.toLocaleLowerCase("es").includes(normalizedQuery)),
    );
  }, [articles, categoryFilter, query]);
  const selectedArticle = articles.find((article) => article.id === selectedId);

  function beginNewArticle() {
    setSelectedId("");
    setDraft(emptyArticle);
    setEditing(true);
    setNotice("");
  }

  function beginEditArticle(article) {
    setDraft({ ...article, tags: article.tags ?? [] });
    setEditing(true);
    setNotice("");
  }

  async function saveArticle(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await knowledgeService.save({
        ...draft,
        tags: typeof draft.tags === "string" ? draft.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : draft.tags,
      });
      setSource(result.source);
      setArticles((current) => result.article.id
        ? [result.article, ...current.filter((article) => article.id !== result.article.id)]
        : current);
      setSelectedId(result.article.id);
      setEditing(false);
      setNotice("Artículo guardado.");
    } catch (saveError) {
      setError(getApiErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="RECURSOS DE SOPORTE"
        title="Base de conocimientos"
        description="Guías técnicas y soluciones documentadas para apoyar la atención y el contexto de la asistencia."
        action={<button type="button" className="button-primary" onClick={beginNewArticle}><FilePlus2 size={16} /> Nuevo artículo</button>}
      />
      <DataSourceNotice source={source} />
      {error && <div className="error-banner" role="alert">{error}<button type="button" onClick={loadArticles}>Reintentar</button></div>}
      {notice && <p className="page-success" role="status">{notice}</p>}

      <div className="knowledge-layout">
        <section className="panel knowledge-browser">
          <div className="knowledge-search-row">
            <label className="knowledge-search"><Search size={17} /><span className="visually-hidden">Buscar artículos</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, sistema o contenido..." /></label>
            <label className="knowledge-category-filter"><span className="visually-hidden">Filtrar por categoría</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="">Todas las categorías</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          </div>
          <div className="knowledge-list-heading"><strong>Artículos</strong><span>{visibleArticles.length}</span></div>
          <div className="knowledge-article-list">
            {loading ? <p className="empty-inline">Cargando artículos...</p> : visibleArticles.length ? visibleArticles.map((article) => (
              <button type="button" key={article.id} className={`knowledge-article-option${selectedId === article.id ? " selected" : ""}`} onClick={() => { setSelectedId(article.id); setEditing(false); setNotice(""); }}>
                <span className="knowledge-article-icon"><BookOpen size={16} /></span>
                <span className="knowledge-article-copy"><strong>{article.title}</strong><small>{article.category} · {article.affectedSystem}</small><small>Actualizado {formatUpdated(article.updatedAt)}</small></span>
              </button>
            )) : <p className="empty-inline">No hay artículos que coincidan con la búsqueda.</p>}
          </div>
        </section>

        <section className="panel knowledge-reader">
          {editing ? (
            <>
              <div className="panel-heading"><div><h2>{draft.id ? "Editar artículo" : "Nuevo artículo"}</h2><p>Documenta una solución clara y reutilizable.</p></div><button type="button" className="icon-close" onClick={() => { setEditing(false); setNotice(""); }} aria-label="Cancelar edición"><X size={17} /></button></div>
              <form className="knowledge-form" onSubmit={saveArticle}>
                <label>Título<input required maxLength={140} value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} /></label>
                <div className="form-grid">
                  <label>Categoría<select value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}>{!categories.includes(draft.category) && <option>{draft.category}</option>}{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                  <label>Sistema afectado<select value={draft.affectedSystem} onChange={(event) => setDraft((current) => ({ ...current, affectedSystem: event.target.value }))}>{catalogs.affectedSystems.map((system) => <option key={system}>{system}</option>)}</select></label>
                </div>
                <label>Contenido<textarea required rows="12" value={draft.content} onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))} placeholder="Describe el contexto, pasos de diagnóstico y solución documentada." /></label>
                <label>Etiquetas<input value={Array.isArray(draft.tags) ? draft.tags.join(", ") : draft.tags} onChange={(event) => setDraft((current) => ({ ...current, tags: event.target.value }))} placeholder="separadas, por, comas" /></label>
                <div className="form-actions"><button type="button" className="button-secondary" onClick={() => setEditing(false)}>Cancelar</button><button type="submit" className="button-primary" disabled={saving}>{saving ? "Guardando..." : "Guardar artículo"}</button></div>
              </form>
            </>
          ) : selectedArticle ? (
            <>
              <div className="knowledge-reader-heading"><div><span className="knowledge-kicker">{selectedArticle.category} · {selectedArticle.affectedSystem}</span><h2>{selectedArticle.title}</h2><p>Actualizado {formatUpdated(selectedArticle.updatedAt)} · {selectedArticle.author}</p></div><button type="button" className="button-secondary" onClick={() => beginEditArticle(selectedArticle)}><Pencil size={15} /> Editar</button></div>
              <div className="knowledge-content">{selectedArticle.content}</div>
              {!!selectedArticle.tags?.length && <div className="knowledge-tags">{selectedArticle.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
              <div className="knowledge-context-note"><BookOpen size={17} /><span>Estos artículos pueden servir de contexto para revisar las sugerencias del asistente de clasificación. La validación técnica sigue siendo obligatoria.</span></div>
            </>
          ) : <div className="empty-detail"><BookOpen size={24} /><p>Selecciona un artículo para consultar su contenido.</p></div>}
        </section>
      </div>
    </div>
  );
}
