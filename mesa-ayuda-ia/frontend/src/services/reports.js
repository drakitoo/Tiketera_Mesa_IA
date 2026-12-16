import { api, isBackendUnavailable } from "./api";
import { normalizeTicket, ticketsService } from "./tickets";

const STATUS_CODE_BY_LABEL = {
  Abierto: "OPEN",
  Asignado: "ASSIGNED",
  "En proceso": "IN_PROGRESS",
  "Esperando usuario": "WAITING_USER",
  Resuelto: "RESOLVED",
  Cerrado: "CLOSED",
};

export function filterTickets(tickets, filters) {
  return tickets.filter((ticket) => {
    const created = new Date(ticket.createdAt);
    const afterStart = !filters.startDate || created >= new Date(`${filters.startDate}T00:00:00`);
    const beforeEnd = !filters.endDate || created <= new Date(`${filters.endDate}T23:59:59`);
    return afterStart && beforeEnd &&
      (!filters.status || ticket.status === filters.status) &&
      (!filters.priority || ticket.priority === filters.priority) &&
      (!filters.category || ticket.category === filters.category) &&
      (!filters.assignee || ticket.assignee === filters.assignee);
  });
}

function summarize(tickets) {
  const counts = (key) => [...new Set(tickets.map((ticket) => ticket[key]).filter(Boolean))]
    .map((name) => ({ name, total: tickets.filter((ticket) => ticket[key] === name).length }))
    .sort((a, b) => b.total - a.total);
  return {
    total: tickets.length,
    open: tickets.filter((ticket) => ["Abierto", "Asignado", "Esperando usuario"].includes(ticket.status)).length,
    resolved: tickets.filter((ticket) => ["Resuelto", "Cerrado"].includes(ticket.status)).length,
    byStatus: counts("status"),
    byPriority: counts("priority"),
    byCategory: counts("category"),
    byAssignee: counts("assignee"),
  };
}

export async function fetchReportData(filters) {
  try {
    const params = {
      start_date: filters.startDate || undefined,
      end_date: filters.endDate || undefined,
      status: filters.status ? STATUS_CODE_BY_LABEL[filters.status] ?? filters.status : undefined,
      priority: filters.priority || undefined,
      category: filters.category || undefined,
      assignee: filters.assignee || undefined,
    };
    const { data } = await api.get("/api/v1/reports", { params });
    if (!Array.isArray(data.tickets)) throw new Error("La respuesta del reporte tiene un formato inválido.");
    const tickets = data.tickets.map(normalizeTicket);
    return { tickets, summary: data.summary ?? summarize(tickets), source: "api" };
  } catch (error) {
    if (!isBackendUnavailable(error)) throw error;
    const { tickets, source } = await ticketsService.list();
    const filteredTickets = filterTickets(tickets, filters);
    return { tickets: filteredTickets, summary: summarize(filteredTickets), source };
  }
}
