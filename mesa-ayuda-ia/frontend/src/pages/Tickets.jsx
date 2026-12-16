import { useEffect, useMemo, useState } from "react";
import { ClipboardCheck, Plus, Search, Ticket } from "lucide-react";
import DataSourceNotice from "../components/DataSourceNotice";
import TicketDetail from "../components/prototype/TicketDetail";
import TicketForm from "../components/prototype/TicketForm";
import FollowUpNotes from "../components/prototype/FollowUpNotes";
import { catalogs } from "../types/models";
import { getApiErrorMessage } from "../services/api";
import { ticketsService } from "../services/tickets";
import { usersService } from "../services/users";

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [technicianSource, setTechnicianSource] = useState("local");
  const [source, setSource] = useState("local");
  const [selectedId, setSelectedId] = useState("");
  const [tab, setTab] = useState("tickets");
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      const result = await ticketsService.list();
      setTickets(result.tickets);
      setSource(result.source);
      setSelectedId((current) => result.tickets.some((ticket) => ticket.id === current) ? current : result.tickets[0]?.id || "");
      setError("");
    } catch (loadError) {
      setError(`No se pudieron cargar los tickets: ${getApiErrorMessage(loadError)}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    usersService.list().then(({ users, source: userSource }) => {
      setTechnicianSource(userSource);
      setTechnicians(users.filter((user) => user.active && (!user.roles.length || user.roles.some((role) => role.toLowerCase().includes("técnico") || role.toLowerCase().includes("admin"))))
        .map((user) => `${user.firstName} ${user.lastName}`.trim())
        .filter(Boolean));
    }).catch((loadError) => {
      setTechnicians(["Carlos Méndez", "Sofía Torres"]);
      setError(`No se pudo consultar el directorio de técnicos: ${getApiErrorMessage(loadError)}`);
    });
  }, []);

  const visibleTickets = useMemo(() => tickets.filter((ticket) => {
    const text = `${ticket.id} ${ticket.subject} ${ticket.requester} ${ticket.email} ${ticket.category} ${ticket.affectedSystem}`.toLocaleLowerCase("es");
    return text.includes(query.toLocaleLowerCase("es")) &&
      (!statusFilter || ticket.status === statusFilter) &&
      (!priorityFilter || ticket.priority === priorityFilter);
  }), [tickets, query, statusFilter, priorityFilter]);
  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId);
  const dataSource = source === "local" || technicianSource === "local" ? "local" : "api";

  async function createTicket(input) {
    const result = await ticketsService.create(input);
    setSource(result.source);
    await refresh();
    setSelectedId(result.ticket.id);
    setShowForm(false);
  }

  async function updateTicket(id, updates) {
    try {
      const result = await ticketsService.update(id, updates);
      setSource(result.source);
      await refresh();
    } catch (updateError) {
      setError(`No se pudo actualizar el ticket: ${getApiErrorMessage(updateError)}`);
      throw updateError;
    }
  }

  return (
    <div className="prototype-content">
      <DataSourceNotice source={dataSource} />
      {error && <div className="prototype-error" role="alert">{error}</div>}
      <div className="prototype-tabs" role="tablist" aria-label="Secciones de gestión de tickets">
        <button type="button" role="tab" aria-selected={tab === "tickets"} className={tab === "tickets" ? "active" : ""} onClick={() => setTab("tickets")}><Ticket size={15} /> Tickets</button>
        <button type="button" role="tab" aria-selected={tab === "checklist"} className={tab === "checklist" ? "active" : ""} onClick={() => setTab("checklist")}><ClipboardCheck size={15} /> Seguimiento y notas</button>
      </div>
      {tab === "checklist" ? <FollowUpNotes /> : (
        <>
          {showForm && <TicketForm onCreate={createTicket} onCancel={() => setShowForm(false)} />}
          <div className="prototype-workspace">
            <section className="panel ticket-browser">
              <div className="browser-heading">
                <div><div className="panel-heading"><div><h2>Bandeja de tickets</h2><p>Selecciona una fila para abrir el detalle.</p></div><span className="activity-count">{visibleTickets.length} de {tickets.length}</span></div></div>
                <button type="button" className="button-primary" onClick={() => setShowForm((open) => !open)}><Plus size={16} /> Nuevo ticket</button>
              </div>
              <div className="filter-row">
                <label className="prototype-search"><Search size={17} /><span className="visually-hidden">Buscar tickets</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar ticket o solicitante..." /></label>
                <label><span className="visually-hidden">Filtrar por estado</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">Todos los estados</option>{catalogs.statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
                <label><span className="visually-hidden">Filtrar por prioridad</span><select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option value="">Todas las prioridades</option>{catalogs.priorities.map((value) => <option key={value}>{value}</option>)}</select></label>
              </div>
              <div className="prototype-ticket-list">
                {visibleTickets.length ? (
                  <table className="ticket-inbox-table">
                    <colgroup><col /><col /><col /><col /><col /><col /></colgroup>
                    <thead><tr><th>ID</th><th>Asunto y solicitante</th><th>Categoría</th><th>Prioridad</th><th>Estado</th><th>Última actualización</th></tr></thead>
                    <tbody>{visibleTickets.map((ticket) => (
                      <tr key={ticket.id} className={selectedId === ticket.id ? "selected" : ""} onClick={() => setSelectedId(ticket.id)}>
                        <td><button type="button" className="ticket-select" aria-label={`Abrir ${ticket.id}: ${ticket.subject}`} aria-current={selectedId === ticket.id ? "true" : undefined}>{ticket.id}</button></td>
                        <td><span className="ticket-subject">{ticket.subject}</span><small className="table-requester">{ticket.requester}</small></td>
                        <td>{ticket.category}</td>
                        <td><span className={`priority-chip priority-chip-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td>
                        <td><span className={`status-tag status-tag-${ticket.status.toLowerCase().replaceAll(" ", "-")}`}>{ticket.status}</span></td>
                        <td className="date-cell">{new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(ticket.updatedAt))}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                ) : <p className="empty-prototype">{loading ? "Cargando tickets..." : "No hay tickets que coincidan con estos filtros."}</p>}
              </div>
            </section>
            <div className="ticket-detail-pane">
              {selectedTicket ? <TicketDetail key={selectedTicket.id} ticket={selectedTicket} technicians={technicians} onUpdate={updateTicket} /> : <div className="panel empty-detail">Selecciona un ticket para revisar su detalle.</div>}
            </div>
          </div>
          <p className="scope-note">Gestiona solicitudes, seguimiento y clasificación desde un solo lugar.</p>
        </>
      )}
    </div>
  );
}
