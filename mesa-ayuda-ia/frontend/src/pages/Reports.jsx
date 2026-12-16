import { useEffect, useMemo, useState } from "react";
import { Download, Filter, RefreshCw } from "lucide-react";
import DataSourceNotice from "../components/DataSourceNotice";
import PageHeader from "../components/PageHeader";
import { getApiErrorMessage } from "../services/api";
import { fetchReportData } from "../services/reports";
import { defaultSettings, readSettings } from "../services/settings";
import { catalogs } from "../types/models";

function dateInputValue(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function csvCell(value) {
  const text = String(value ?? "").replaceAll('"', '""');
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe}"`;
}

function downloadReport(tickets, summary) {
  const rows = [
    ["ID", "Asunto", "Solicitante", "Correo", "Estado", "Prioridad", "Categoría", "Sistema", "Técnico asignado", "Creado", "Actualizado"],
    ...tickets.map((ticket) => [
      ticket.id, ticket.subject, ticket.requester, ticket.email, ticket.status,
      ticket.priority, ticket.category, ticket.affectedSystem, ticket.assignee,
      ticket.createdAt, ticket.updatedAt,
    ]),
  ];
  rows.push([]);
  rows.push(["Total de tickets", summary.total]);
  rows.push(["Abiertos o en atención", summary.open]);
  rows.push(["Resueltos o cerrados", summary.resolved]);
  const content = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `reporte-tickets-${dateInputValue(new Date())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [filters, setFilters] = useState({
    startDate: dateInputValue(monthStart),
    endDate: dateInputValue(now),
    status: "",
    priority: "",
    category: "",
    assignee: "",
  });
  const [result, setResult] = useState({ tickets: [], summary: { total: 0, open: 0, resolved: 0, byStatus: [], byPriority: [], byCategory: [], byAssignee: [] }, source: "local" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [settings, setSettings] = useState(defaultSettings);

  async function loadReport(activeFilters = filters) {
    setLoading(true);
    setError("");
    try {
      setResult(await fetchReportData(activeFilters));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
    try {
      setSettings(readSettings());
    } catch (settingsError) {
      setSettingsError(settingsError.message || "No se pudo leer la configuración de SLA.");
    }
  }, []);

  const technicians = useMemo(() => [...new Set(result.tickets.map((ticket) => ticket.assignee).filter((name) => name && name !== "Sin asignar"))], [result.tickets]);
  const resolvedTickets = result.tickets.filter((ticket) => ["Resuelto", "Cerrado"].includes(ticket.status));
  const slaMet = resolvedTickets.filter((ticket) => {
    const elapsedHours = (new Date(ticket.updatedAt).getTime() - new Date(ticket.createdAt).getTime()) / 3600000;
    return elapsedHours <= (settings.sla[ticket.priority] ?? Infinity);
  }).length;
  const slaCompliance = resolvedTickets.length ? Math.round((slaMet / resolvedTickets.length) * 100) : null;

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="ANÁLISIS OPERATIVO"
        title="Reportes"
        description="Analiza volumen, prioridades, estados, categorías y carga por técnico."
        action={<button type="button" className="button-secondary" onClick={() => downloadReport(result.tickets, result.summary)} disabled={!result.tickets.length}><Download size={16} /> Exportar CSV</button>}
      />
      <DataSourceNotice source={result.source} />
      {error && <div className="error-banner" role="alert">{error}<button type="button" onClick={() => loadReport()}>Reintentar</button></div>}
      {settingsError && <div className="error-banner" role="alert">{settingsError}</div>}

      <section className="panel report-filter-panel">
        <div className="panel-heading"><div><h2>Filtros del reporte</h2><p>El periodo se aplica según la fecha de creación del ticket.</p></div><Filter size={17} /></div>
        <form className="report-filters" onSubmit={(event) => { event.preventDefault(); loadReport(); }}>
          <label>Desde<input type="date" name="startDate" value={filters.startDate} onChange={updateFilter} /></label>
          <label>Hasta<input type="date" name="endDate" value={filters.endDate} onChange={updateFilter} /></label>
          <label>Estado<select name="status" value={filters.status} onChange={updateFilter}><option value="">Todos</option>{catalogs.statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label>Prioridad<select name="priority" value={filters.priority} onChange={updateFilter}><option value="">Todas</option>{catalogs.priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
          <label>Categoría<select name="category" value={filters.category} onChange={updateFilter}><option value="">Todas</option>{settings.categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Técnico<select name="assignee" value={filters.assignee} onChange={updateFilter}><option value="">Todos</option>{technicians.map((technician) => <option key={technician}>{technician}</option>)}</select></label>
          <button type="submit" className="button-primary" disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""} /> {loading ? "Generando..." : "Aplicar filtros"}</button>
        </form>
      </section>

      <section className="report-summary-grid" aria-label="Resumen del reporte">
        <article className="report-metric"><span>Tickets en el periodo</span><strong>{result.summary.total}</strong><small>Según los filtros aplicados</small></article>
        <article className="report-metric"><span>Abiertos o en atención</span><strong>{result.summary.open}</strong><small>Requieren seguimiento</small></article>
        <article className="report-metric"><span>Resueltos o cerrados</span><strong>{result.summary.resolved}</strong><small>Atenciones finalizadas</small></article>
        <article className="report-metric"><span>Cumplimiento SLA</span><strong>{slaCompliance === null ? "Sin datos" : `${slaCompliance}%`}</strong><small>{slaCompliance === null ? "No hay tickets resueltos" : `${slaMet} de ${resolvedTickets.length} dentro del tiempo`}</small></article>
      </section>

      <section className="reports-grid">
        <article className="panel report-breakdown"><div className="panel-heading"><div><h2>Por estado</h2><p>Tickets agrupados por ciclo de atención</p></div></div><BreakdownList items={result.summary.byStatus} empty="Sin datos para mostrar." /></article>
        <article className="panel report-breakdown"><div className="panel-heading"><div><h2>Por prioridad</h2><p>Distribución P1–P4</p></div></div><BreakdownList items={result.summary.byPriority} empty="Sin datos para mostrar." /></article>
        <article className="panel report-breakdown"><div className="panel-heading"><div><h2>Por categoría</h2><p>Volumen por área de soporte</p></div></div><BreakdownList items={result.summary.byCategory} empty="Sin datos para mostrar." /></article>
        <article className="panel report-breakdown"><div className="panel-heading"><div><h2>Por técnico</h2><p>Tickets asignados</p></div></div><BreakdownList items={result.summary.byAssignee} empty="Sin tickets asignados." /></article>
      </section>

      <section className="panel report-table-panel">
        <div className="panel-heading"><div><h2>Detalle de tickets</h2><p>Registros incluidos en el resumen y la exportación</p></div><span className="activity-count">{result.tickets.length} registros</span></div>
        <div className="table-scroll">
          <table><thead><tr><th>ID</th><th>Asunto</th><th>Estado</th><th>Prioridad</th><th>Categoría</th><th>Técnico</th><th>Fecha</th></tr></thead>
            <tbody>{result.tickets.map((ticket) => <tr key={ticket.id}><td><strong className="ticket-number">{ticket.id}</strong></td><td>{ticket.subject}</td><td>{ticket.status}</td><td><span className={`priority-chip priority-chip-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td><td>{ticket.category}</td><td>{ticket.assignee}</td><td>{new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(new Date(ticket.createdAt))}</td></tr>)}</tbody>
          </table>
          {loading && result.tickets.length === 0 && <p className="empty-inline">Generando reporte...</p>}
          {!loading && result.tickets.length === 0 && <p className="empty-inline">No hay tickets para los filtros seleccionados.</p>}
        </div>
      </section>
    </div>
  );
}

function BreakdownList({ items, empty }) {
  if (!items.length) return <p className="empty-inline">{empty}</p>;
  const max = Math.max(...items.map((item) => item.total), 1);
  return (
    <ul className="report-breakdown-list">
      {items.map((item) => <li key={item.name}><div><span>{item.name}</span><strong>{item.total}</strong></div><span className="report-bar-track"><i style={{ width: `${(item.total / max) * 100}%` }} /></span></li>)}
    </ul>
  );
}
