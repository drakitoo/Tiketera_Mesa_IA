/**
 * UI models use camelCase and localized status labels. API DTOs use the
 * documented snake_case fields and uppercase status codes.
 *
 * @typedef {"Abierto" | "Asignado" | "En proceso" | "Esperando usuario" | "Resuelto" | "Cerrado"} TicketStatus
 * @typedef {"OPEN" | "ASSIGNED" | "IN_PROGRESS" | "WAITING_USER" | "RESOLVED" | "CLOSED"} ApiTicketStatus
 * @typedef {"P1" | "P2" | "P3" | "P4"} TicketPriority
 * @typedef {{ id: string, date: string, author: string, message: string, kind: "system" | "comment" }} TicketHistory
 * @typedef {{ category: string, type: string, affectedSystem: string, priority: TicketPriority, justification: string, validated: boolean, validatedBy: string | null, validatedAt: string | null }} AISuggestion
 * @typedef {{ id: string, subject: string, description: string, requester: string, email: string, category: string, type: string, affectedSystem: string, priority: TicketPriority, status: TicketStatus, assignee: string, createdAt: string, updatedAt: string, history: TicketHistory[], aiSuggestion: AISuggestion }} Ticket
 * @typedef {{ categories: string[], types: string[], affectedSystems: string[], priorities: TicketPriority[], statuses: TicketStatus[] }} Catalogs
 *
 * @typedef {{ id: string, timestamp: string, actor: string, action: string }} ApiTicketHistory
 * @typedef {{ category: string, request_type: string, affected_system: string, priority: TicketPriority, justification: string, validated: boolean, validated_by?: string }} ApiAISuggestion
 * @typedef {{ id: string, subject: string, description: string, requester_name: string, requester_email: string, status: ApiTicketStatus | TicketStatus, category: string, request_type: string, affected_system: string, priority: TicketPriority, assigned_to: string | null, created_at: string, updated_at: string, ai_suggestion?: ApiAISuggestion, history: ApiTicketHistory[] }} ApiTicket
 * @typedef {Pick<ApiTicket, "subject" | "description" | "requester_name" | "requester_email" | "category" | "request_type" | "affected_system" | "priority">} ApiCreateTicket
 * @typedef {{ id: number | string, first_name: string, last_name: string, email: string, active: boolean, roles?: string[], department?: string }} ApiUser
 * @typedef {{ id: string, title: string, content: string, category: string, affected_system: string, updated_at: string, author: string, tags: string[] }} ApiKnowledgeArticle
 * @typedef {{ id: string, title: string, content: string, category: string, affectedSystem: string, updatedAt: string, author: string, tags: string[] }} KnowledgeArticle
 * @typedef {{ startDate?: string, endDate?: string, status?: TicketStatus, priority?: TicketPriority, category?: string, assignee?: string }} ReportFilters
 * @typedef {{ total_tickets: number, open_tickets: number, in_progress_tickets: number, resolved_tickets: number, average_first_response_minutes: number | null, average_resolution_hours: number | null, tickets_by_status: { name: string, value: number }[], tickets_by_priority: { name: string, value: number }[], tickets_by_category: { name: string, value: number }[] }} ApiDashboardStats
 * @typedef {{ categories: string[], priorities: TicketPriority[], sla: Record<TicketPriority, number>, ai: { enabled: boolean, model: string, requireHumanApproval: true } }} HelpdeskSettings
 */

/** @type {Catalogs} */
export const catalogs = {
  categories: [
    "Accesos y cuentas",
    "Sistemas / Aplicaciones",
    "Correo institucional",
    "Hardware y periféricos",
    "Red y conectividad",
  ],
  types: ["Incidente", "Requerimiento de servicio", "Consulta técnica", "Acceso / Permisos"],
  affectedSystems: [
    "ERP Institucional",
    "Correo Corporativo",
    "Red Interna",
    "Estaciones de Trabajo",
    "Portal Web",
  ],
  priorities: ["P1", "P2", "P3", "P4"],
  statuses: ["Abierto", "Asignado", "En proceso", "Esperando usuario", "Resuelto", "Cerrado"],
};

/** @type {Record<TicketPriority, string>} */
export const priorityDescriptions = {
  P1: "Crítica · impacto amplio y servicio esencial interrumpido",
  P2: "Alta · impacto significativo que requiere atención prioritaria",
  P3: "Media · impacto acotado con alternativa temporal",
  P4: "Baja · consulta o solicitud sin interrupción relevante",
};
