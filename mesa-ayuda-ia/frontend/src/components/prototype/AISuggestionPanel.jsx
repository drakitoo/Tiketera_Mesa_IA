import { useEffect, useState } from "react";
import { CheckCircle2, Pencil, ClipboardList } from "lucide-react";
import { catalogs, priorityDescriptions } from "../../types/models";
import { readSettings } from "../../services/settings";

export default function AISuggestionPanel({ suggestion, onValidate }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(suggestion);
  const [technician, setTechnician] = useState("Técnico de soporte");
  const [categories, setCategories] = useState(catalogs.categories);
  const [configurationError, setConfigurationError] = useState("");

  useEffect(() => {
    setDraft(suggestion);
    setEditing(false);
  }, [suggestion]);

  useEffect(() => {
    try {
      setCategories(readSettings().categories);
      setConfigurationError("");
    } catch (error) {
      setConfigurationError(error.message || "No se pudieron cargar las categorías configuradas.");
    }
  }, []);

  const change = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    onValidate({ ...draft, validated: true, validatedBy: technician.trim() || "Técnico de soporte", validatedAt: new Date().toISOString() });
    setEditing(false);
  };

  return (
    <section className="panel ai-panel" aria-labelledby="ai-suggestion-title">
      <div className="panel-heading">
        <div className="ai-heading">
          <span className="ai-icon"><ClipboardList size={17} /></span>
          <div><h2 id="ai-suggestion-title">Asistente de clasificación</h2><p>Propuesta asistiva · requiere validación técnica</p></div>
        </div>
        {suggestion.validated && <span className="validated-badge"><CheckCircle2 size={13} /> Validada</span>}
      </div>
      {editing ? (
        <form className="suggestion-form" onSubmit={submit}>
          <div className="form-grid">
            <label>Categoría<select value={draft.category} onChange={change("category")}>{!categories.includes(draft.category) && <option>{draft.category}</option>}{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>Tipo<select value={draft.type} onChange={change("type")}>{catalogs.types.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>Sistema afectado<select value={draft.affectedSystem} onChange={change("affectedSystem")}>{catalogs.affectedSystems.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>Prioridad<select value={draft.priority} onChange={change("priority")}>{catalogs.priorities.map((value) => <option key={value}>{value}</option>)}</select></label>
          </div>
          <label>Justificación breve<textarea rows="2" value={draft.justification} onChange={change("justification")} required /></label>
          <label>Validado por<input value={technician} onChange={(event) => setTechnician(event.target.value)} required /></label>
          <div className="form-actions"><button type="button" className="button-secondary" onClick={() => setEditing(false)}>Cancelar</button><button type="submit" className="button-primary"><CheckCircle2 size={15} /> Editar / Validar por técnico</button></div>
        </form>
      ) : (
        <>
          <dl className="suggestion-values">
            <div><dt>Categoría</dt><dd>{suggestion.category}</dd></div>
            <div><dt>Tipo</dt><dd>{suggestion.type}</dd></div>
            <div><dt>Sistema afectado</dt><dd>{suggestion.affectedSystem}</dd></div>
            <div><dt>Prioridad sugerida</dt><dd><span className={`priority-chip priority-chip-${suggestion.priority.toLowerCase()}`}>{suggestion.priority}</span><small>{priorityDescriptions[suggestion.priority]}</small></dd></div>
          </dl>
          <div className="ai-justification"><strong>Justificación</strong><p>{suggestion.justification}</p></div>
          {suggestion.validated && <p className="validation-meta">Revisada por {suggestion.validatedBy} · {new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(suggestion.validatedAt))}</p>}
          <button type="button" className="button-secondary suggestion-edit" onClick={() => setEditing(true)}><Pencil size={14} /> {suggestion.validated ? "Editar propuesta" : "Editar / Validar por técnico"}</button>
        </>
      )}
      {configurationError && <p className="inline-error" role="alert">{configurationError}</p>}
      <p className="assistive-notice">La IA solo propone y resume. No ejecuta comandos ni realiza acciones en infraestructura.</p>
    </section>
  );
}
