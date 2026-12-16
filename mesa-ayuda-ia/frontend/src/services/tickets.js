import { api, withLocalFallback } from "./api";
import { mockTicketsService } from "./mock/tickets";

const API_PATH = "/api/v1/tickets";

const statusFromApi = {
  OPEN: "Abierto",
  ASSIGNED: "Asignado",
  IN_PROGRESS: "En proceso",
  WAITING_USER: "Esperando usuario",
  RESOLVED: "Resuelto",
  CLOSED: "Cerrado",
};

const statusToApi = Object.fromEntries(
  Object.entries(statusFromApi).map(([code, label]) => [label, code]),
);

const categoryAliases = {
  Accesos: "Accesos y cuentas",
  Hardware: "Hardware y periféricos",
  Software: "Sistemas / Aplicaciones",
  "Sistemas / aplicaciones": "Sistemas / Aplicaciones",
  Correo: "Correo institucional",
  Redes: "Red y conectividad",
};

const typeAliases = {
  "Solicitud de servicio": "Requerimiento de servicio",
  Consulta: "Consulta técnica",
};

const systemAliases = {
  ERP: "ERP Institucional",
  "Correo corporativo": "Correo Corporativo",
  "Equipo de usuario": "Estaciones de Trabajo",
  "Red interna": "Red Interna",
  "Portal web": "Portal Web",
};

export function normalizeTicket(record = {}) {
  const suggestion = record.ai_suggestion ?? record.aiSuggestion ?? {};
  const history = record.history ?? [];
  const affectedSystem = record.affected_system ?? record.affectedSystem ?? "";
  return {
    id: String(record.id ?? record.ticket_number ?? record.ticket_id ?? ""),
    subject: record.subject ?? record.title ?? "",
    description: record.description ?? "",
    requester: record.requester_name ?? record.requester ?? "",
    email: record.requester_email ?? record.email ?? "",
    category: categoryAliases[record.category] ?? record.category ?? "",
    type: typeAliases[record.request_type ?? record.type] ?? record.request_type ?? record.type ?? "",
    affectedSystem: systemAliases[affectedSystem] ?? affectedSystem,
    priority: String(record.priority ?? "P4").toUpperCase(),
    status: statusFromApi[String(record.status ?? "").toUpperCase()] ?? record.status ?? "Abierto",
    assignee: record.assigned_to ?? record.assignee ?? "Sin asignar",
    createdAt: record.created_at ?? record.createdAt ?? new Date().toISOString(),
    updatedAt: record.updated_at ?? record.updatedAt ?? record.created_at ?? new Date().toISOString(),
    history: history.map((entry, index) => ({
      id: String(entry.id ?? `history-${index}`),
      date: entry.timestamp ?? entry.date ?? entry.created_at ?? new Date().toISOString(),
      author: entry.actor ?? entry.author ?? "Sistema",
      message: entry.action ?? entry.message ?? "",
      kind: entry.kind === "comment" || entry.action_type === "comment" ? "comment" : "system",
    })),
    aiSuggestion: {
      category: categoryAliases[suggestion.category] ?? suggestion.category ?? record.category ?? "",
      type: typeAliases[suggestion.request_type ?? suggestion.type] ?? suggestion.request_type ?? suggestion.type ?? record.request_type ?? "",
      affectedSystem: systemAliases[suggestion.affected_system ?? suggestion.affectedSystem ?? affectedSystem] ?? suggestion.affected_system ?? suggestion.affectedSystem ?? affectedSystem,
      priority: String(suggestion.priority ?? record.priority ?? "P4").toUpperCase(),
      justification: suggestion.justification ?? "",
      validated: Boolean(suggestion.validated),
      validatedBy: suggestion.validated_by ?? suggestion.validatedBy ?? null,
      validatedAt: suggestion.validated_at ?? suggestion.validatedAt ?? null,
    },
  };
}

function toApiCreatePayload(input) {
  return {
    subject: input.subject,
    description: input.description,
    requester_name: input.requester,
    requester_email: input.email,
    category: input.category,
    request_type: input.type,
    affected_system: input.affectedSystem,
    priority: input.priority,
  };
}

function toApiUpdatePayload(updates) {
  const payload = {};
  if (updates.status) payload.status = statusToApi[updates.status] ?? updates.status;
  if (updates.assignee !== undefined) payload.assigned_to = updates.assignee;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.type !== undefined) payload.request_type = updates.type;
  if (updates.affectedSystem !== undefined) payload.affected_system = updates.affectedSystem;
  if (updates.priority !== undefined) payload.priority = updates.priority;
  if (updates.historyMessage?.trim()) payload.note = updates.historyMessage.trim();
  if (updates.author) payload.actor = updates.author;
  if (updates.aiSuggestion) {
    payload.ai_suggestion = {
      category: updates.aiSuggestion.category,
      request_type: updates.aiSuggestion.type,
      affected_system: updates.aiSuggestion.affectedSystem,
      priority: updates.aiSuggestion.priority,
      justification: updates.aiSuggestion.justification,
      validated: updates.aiSuggestion.validated,
      validated_by: updates.aiSuggestion.validatedBy,
      validated_at: updates.aiSuggestion.validatedAt,
    };
  }
  return payload;
}

function listFromResponse(data) {
  const items = Array.isArray(data) ? data : data?.items ?? data?.tickets ?? data?.results;
  if (!Array.isArray(items)) throw new Error("La respuesta de tickets tiene un formato inválido.");
  return items.map(normalizeTicket);
}

export const ticketsService = {
  async list() {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.get(API_PATH);
        return listFromResponse(data);
      },
      async () => (await mockTicketsService.list()).map(normalizeTicket),
    );
    return { tickets: result.data, source: result.source };
  },

  async create(input) {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.post(API_PATH, toApiCreatePayload(input));
        return normalizeTicket(data);
      },
      () => mockTicketsService.create(input),
    );
    return { ticket: normalizeTicket(result.data), source: result.source };
  },

  async update(id, updates) {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.patch(`${API_PATH}/${encodeURIComponent(id)}`, toApiUpdatePayload(updates));
        return normalizeTicket(data);
      },
      () => mockTicketsService.update(id, updates),
    );
    return { ticket: normalizeTicket(result.data), source: result.source };
  },

  catalogs: mockTicketsService.catalogs,
};
