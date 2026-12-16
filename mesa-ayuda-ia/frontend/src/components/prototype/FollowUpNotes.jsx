import { useEffect, useState } from "react";
import { ClipboardList, Save } from "lucide-react";
import DataSourceNotice from "../DataSourceNotice";
import { followUpsService } from "../../services/followUps";
import { ticketsService } from "../../services/tickets";

const noteTypes = ["Actualización técnica", "Seguimiento operativo", "Comunicación con solicitante", "Pendiente / bloqueo", "Resolución"];

export default function FollowUpNotes() {
  const [notes, setNotes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ ticketId: "", type: noteTypes[0], author: "Técnico de soporte", content: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      setNotes(followUpsService.list());
    } catch (loadError) {
      setError(loadError.message);
    }
    ticketsService.list().then((result) => setTickets(result.tickets)).catch((loadError) => setError(loadError.message));
  }, []);

  async function saveNote(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await followUpsService.add({ ...form, content: form.content.trim() });
      setNotes((current) => [result.note, ...current]);
      setForm((current) => ({ ...current, content: "" }));
      setNotice(result.ticketSource === "api"
        ? "Nota registrada en el ticket y en el seguimiento local."
        : "Nota registrada en este navegador.");
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar la nota.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <DataSourceNotice source="local" message="El registro general se guarda en este navegador; las notas ligadas a tickets se envían al historial de la API cuando ese endpoint está disponible." />
      <div className="follow-up-layout">
        <section className="panel follow-up-form-panel">
          <div className="panel-heading"><div><h2>Registrar seguimiento</h2><p>Documenta acciones técnicas, comunicaciones y pendientes.</p></div><ClipboardList size={18} /></div>
          <form className="follow-up-form" onSubmit={saveNote}>
            <label>Ticket relacionado<select value={form.ticketId} onChange={(event) => setForm((current) => ({ ...current, ticketId: event.target.value }))}><option value="">Nota general de operación</option>{tickets.map((ticket) => <option key={ticket.id} value={ticket.id}>{ticket.id} · {ticket.subject}</option>)}</select></label>
            <label>Tipo de registro<select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}>{noteTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Responsable<input required maxLength={100} value={form.author} onChange={(event) => setForm((current) => ({ ...current, author: event.target.value }))} /></label>
            <label>Detalle de la actividad<textarea required minLength={5} maxLength={1500} rows="6" value={form.content} onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))} placeholder="Describe el trabajo realizado, resultado y próximos pasos." /></label>
            {error && <p className="inline-error" role="alert">{error}</p>}
            {notice && <p className="page-success" role="status">{notice}</p>}
            <button type="submit" className="button-primary" disabled={saving}><Save size={15} /> {saving ? "Guardando..." : "Guardar seguimiento"}</button>
          </form>
        </section>

        <section className="panel follow-up-history-panel">
          <div className="panel-heading"><div><h2>Registro de seguimiento</h2><p>Actividad documentada por el equipo de soporte.</p></div><span className="activity-count">{notes.length} registros</span></div>
          {notes.length ? (
            <ol className="follow-up-list">{notes.map((note) => (
              <li key={note.id}>
                <span className="follow-up-marker" />
                <div className="follow-up-entry">
                  <div className="follow-up-entry-heading"><strong>{note.type}</strong><time>{new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(note.createdAt))}</time></div>
                  <p>{note.content}</p>
                  <small>{note.ticketId ? `${note.ticketId} · ` : ""}{note.author}</small>
                </div>
              </li>
            ))}</ol>
          ) : <div className="empty-detail"><ClipboardList size={24} /><p>Aún no hay registros de seguimiento.</p></div>}
        </section>
      </div>
    </>
  );
}
