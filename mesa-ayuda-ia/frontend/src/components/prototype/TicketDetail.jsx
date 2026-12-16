import { useEffect, useState } from "react";
import { MessageSquareText, Save } from "lucide-react";
import { catalogs } from "../../types/models";
import AISuggestionPanel from "./AISuggestionPanel";
import TicketKnowledgeContext from "./TicketKnowledgeContext";

function formatDate(value) {
  return new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function TicketDetail({ ticket, technicians = [], onUpdate }) {
  const [status, setStatus] = useState(ticket.status);
  const [assignee, setAssignee] = useState(ticket.assignee);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setStatus(ticket.status);
    setAssignee(ticket.assignee);
    setNotice("");
  }, [ticket.id, ticket.status, ticket.assignee]);

  async function saveUpdate(event) {
    event.preventDefault();
    if (!note.trim() && status === ticket.status && assignee === ticket.assignee) return;
    try {
      await onUpdate(ticket.id, { status, assignee, historyMessage: note, author: "Técnico de soporte" });
      setNote("");
      setNotice("Actualización guardada en el historial.");
    } catch (error) {
      setNotice(`No se guardó la actualización: ${error.message}`);
    }
  }

  async function validateSuggestion(aiSuggestion) {
    try {
      await onUpdate(ticket.id, {
        category: aiSuggestion.category,
        type: aiSuggestion.type,
        affectedSystem: aiSuggestion.affectedSystem,
        priority: aiSuggestion.priority,
        aiSuggestion,
      });
      setNotice("Propuesta revisada por el técnico y guardada.");
    } catch (error) {
      setNotice(`No se guardó la propuesta: ${error.message}`);
    }
  }

  return (
    <div className="ticket-detail-column">
      <section className="panel ticket-detail-panel">
        <div className="detail-title-row"><div><span className="ticket-number">{ticket.id}</span><h2>{ticket.subject}</h2></div><span className={`status-tag status-tag-${ticket.status.toLowerCase().replaceAll(" ", "-")}`}>{ticket.status}</span></div>
        <p className="ticket-description">{ticket.description}</p>
        <dl className="ticket-metadata">
          <div><dt>Solicitante</dt><dd>{ticket.requester}<small>{ticket.email}</small></dd></div>
          <div><dt>Asignado a</dt><dd>{ticket.assignee}</dd></div>
          <div><dt>Creado</dt><dd>{formatDate(ticket.createdAt)}</dd></div>
          <div><dt>Actualizado</dt><dd>{formatDate(ticket.updatedAt)}</dd></div>
        </dl>
        <form className="update-form" onSubmit={saveUpdate}>
          <div className="update-form-heading"><h3>Estado y seguimiento</h3><span>El cambio queda registrado en el historial</span></div>
          <label>Estado<select value={status} onChange={(event) => setStatus(event.target.value)}>{catalogs.statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Asignado a<select value={assignee} onChange={(event) => setAssignee(event.target.value)}>
            <option>Sin asignar</option>
            {assignee !== "Sin asignar" && !technicians.includes(assignee) && <option>{assignee}</option>}
            {technicians.map((name) => <option key={name}>{name}</option>)}
          </select></label>
          <label>Nota de seguimiento<textarea rows="2" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Añade un comentario visible en el historial..." /></label>
          <div className="form-actions"><span className="save-notice" role="status">{notice}</span><button type="submit" className="button-primary"><Save size={14} /> Guardar actualización</button></div>
        </form>
      </section>

      <AISuggestionPanel key={ticket.id} suggestion={ticket.aiSuggestion} onValidate={validateSuggestion} />
      <TicketKnowledgeContext ticket={ticket} />

      <section className="panel history-panel">
        <div className="panel-heading"><div><h2>Historial del ticket</h2><p>{ticket.history.length} eventos registrados</p></div><MessageSquareText size={17} className="history-icon" /></div>
        <ol className="history-list">{[...ticket.history].reverse().map((entry) => (
          <li key={entry.id}><span className={`history-marker ${entry.kind === "comment" ? "comment-marker" : ""}`} /><div><div className="history-line"><strong>{entry.author}</strong><time>{formatDate(entry.date)}</time></div><p>{entry.message}</p></div></li>
        ))}</ol>
      </section>
    </div>
  );
}
