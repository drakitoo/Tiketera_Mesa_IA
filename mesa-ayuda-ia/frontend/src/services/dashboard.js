import { api, isBackendUnavailable } from "./api";
import { ticketsService } from "./tickets";

const STATUS_KEYS = ["open", "assigned", "in_progress", "waiting_user", "resolved", "closed"];
const STATUS_CODE_BY_LABEL = {
  Abierto: "open",
  Asignado: "assigned",
  "En proceso": "in_progress",
  "Esperando usuario": "waiting_user",
  Resuelto: "resolved",
  Cerrado: "closed",
};
const PRIORITIES = ["P1", "P2", "P3", "P4"];

function minutesBetween(start, end) {
  return Math.max(0, (new Date(end).getTime() - new Date(start).getTime()) / 60000);
}

function deriveDashboardStats(tickets) {
  const statusCounts = Object.fromEntries(STATUS_KEYS.map((key) => [key, 0]));
  const priorityCounts = Object.fromEntries(PRIORITIES.map((key) => [key, 0]));
  const categories = new Map();
  const responseTimes = [];
  const resolutionTimes = [];

  tickets.forEach((ticket) => {
    const status = STATUS_CODE_BY_LABEL[ticket.status] ?? "open";
    statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    if (PRIORITIES.includes(ticket.priority)) priorityCounts[ticket.priority] += 1;
    categories.set(ticket.category || "Sin categoría", (categories.get(ticket.category || "Sin categoría") ?? 0) + 1);

    const firstResponse = ticket.history.find((entry) => entry.kind === "comment");
    if (firstResponse) responseTimes.push(minutesBetween(ticket.createdAt, firstResponse.date));
    if (["Resuelto", "Cerrado"].includes(ticket.status)) {
      resolutionTimes.push(minutesBetween(ticket.createdAt, ticket.updatedAt) / 60);
    }
  });

  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date;
  });
  const ticketsCreated = dates.map((date) => {
    const key = date.toLocaleDateString("sv-SE");
    return {
      label: date.toLocaleDateString("es", { weekday: "short" }).replace(".", ""),
      total: tickets.filter((ticket) => new Date(ticket.createdAt).toLocaleDateString("sv-SE") === key).length,
    };
  });
  const openCount = statusCounts.open + statusCounts.assigned + statusCounts.waiting_user;

  return {
    total_tickets: tickets.length,
    open_tickets: openCount,
    in_progress_tickets: statusCounts.in_progress,
    resolved_tickets: statusCounts.resolved + statusCounts.closed,
    average_first_response_minutes: responseTimes.length
      ? Math.round(responseTimes.reduce((sum, value) => sum + value, 0) / responseTimes.length)
      : null,
    average_resolution_hours: resolutionTimes.length
      ? Math.round((resolutionTimes.reduce((sum, value) => sum + value, 0) / resolutionTimes.length) * 10) / 10
      : null,
    tickets_by_status: STATUS_KEYS.map((name) => ({ name, value: statusCounts[name] })),
    tickets_by_priority: PRIORITIES.map((name) => ({ name, value: priorityCounts[name] })),
    tickets_by_category: [...categories].map(([name, value]) => ({ name, value })),
    tickets_created_last_seven_days: ticketsCreated,
    recent_activity: [...tickets]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 6)
      .map((ticket) => ({
        ticket_number: ticket.id,
        subject: ticket.subject,
        requester: ticket.requester,
        category: ticket.category,
        priority: ticket.priority,
        status: STATUS_CODE_BY_LABEL[ticket.status] ?? "open",
        updated_at: ticket.updatedAt,
      })),
  };
}

function normalizeApiStats(data) {
  const normalizeStatusKey = (name) => {
    const value = String(name ?? "").toUpperCase();
    const keys = {
      OPEN: "open",
      ABIERTO: "open",
      ASSIGNED: "assigned",
      ASIGNADO: "assigned",
      IN_PROGRESS: "in_progress",
      "EN PROCESO": "in_progress",
      WAITING_USER: "waiting_user",
      "ESPERANDO USUARIO": "waiting_user",
      RESOLVED: "resolved",
      RESUELTO: "resolved",
      CLOSED: "closed",
      CERRADO: "closed",
    };
    return keys[value] ?? value.toLowerCase();
  };
  const normalizePriority = (name) => ({
    URGENT: "P1",
    HIGH: "P2",
    MEDIUM: "P3",
    LOW: "P4",
  }[String(name ?? "").toUpperCase()] ?? String(name ?? "").toUpperCase());
  const statusData = data.tickets_by_status ?? data.ticketsByStatus ?? [];
  const priorityData = data.tickets_by_priority ?? data.ticketsByPriority ?? [];
  const recentActivity = data.recent_activity ?? data.recentActivity ?? [];
  return {
    ...data,
    total_tickets: Number(data.total_tickets ?? data.total ?? 0),
    open_tickets: Number(data.open_tickets ?? 0),
    in_progress_tickets: Number(data.in_progress_tickets ?? 0),
    resolved_tickets: Number(data.resolved_tickets ?? 0),
    average_first_response_minutes: data.average_first_response_minutes ?? data.avg_first_response_minutes ?? null,
    average_resolution_hours: data.average_resolution_hours ?? data.avg_resolution_hours ?? null,
    tickets_by_status: statusData.map((item) => ({ name: normalizeStatusKey(item.name ?? item.status), value: Number(item.value ?? item.total ?? 0) })),
    tickets_by_priority: priorityData.map((item) => ({ name: normalizePriority(item.name ?? item.priority), value: Number(item.value ?? item.total ?? 0) })),
    tickets_by_category: (data.tickets_by_category ?? data.ticketsByCategory ?? []).map((item) => ({ name: item.name ?? item.category, value: Number(item.value ?? item.total ?? 0) })),
    tickets_created_last_seven_days: data.tickets_created_last_seven_days ?? [],
    recent_activity: recentActivity.map((item) => ({
      ...item,
      ticket_number: item.ticket_number ?? item.id,
      requester: item.requester ?? item.requester_name ?? "",
      status: normalizeStatusKey(item.status),
      priority: normalizePriority(item.priority),
      updated_at: item.updated_at ?? item.updatedAt,
    })),
  };
}

export async function fetchDashboardStats() {
  try {
    const { data } = await api.get("/api/v1/dashboard/stats");
    return { ...normalizeApiStats(data), source: "api" };
  } catch (error) {
    if (!isBackendUnavailable(error)) throw error;
    const { tickets, source } = await ticketsService.list();
    return { ...deriveDashboardStats(tickets), source };
  }
}
