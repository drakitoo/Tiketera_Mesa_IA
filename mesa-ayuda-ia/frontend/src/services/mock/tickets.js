import { catalogs } from "../../types/models";

const STORAGE_KEY = "mesa-ayuda-tickets-v1";
const LEGACY_STORAGE_KEY = "mesa-ayuda-prototipo-tickets-v1";

const now = new Date();
const hoursAgo = (hours) => new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();

/** @type {import("../../types/models").Ticket[]} */
const initialTickets = [
  {
    id: "TK-1042",
    subject: "No puedo ingresar al ERP desde esta mañana",
    description: "Al iniciar sesión aparece el mensaje «usuario no autorizado». Ayer funcionaba con normalidad.",
    requester: "Lucía Fernández",
    email: "lucia.fernandez@empresa.local",
    category: "Accesos",
    type: "Incidente",
    affectedSystem: "ERP",
    priority: "P2",
    status: "En proceso",
    assignee: "Carlos Méndez",
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(1),
    history: [
      { id: "h-1042-1", date: hoursAgo(5), author: "Lucía Fernández", message: "Ticket registrado desde el portal.", kind: "system" },
      { id: "h-1042-2", date: hoursAgo(3), author: "Carlos Méndez", message: "Se verificará el estado del acceso con el área responsable.", kind: "comment" },
    ],
    aiSuggestion: {
      category: "Accesos", type: "Incidente", affectedSystem: "ERP", priority: "P2",
      justification: "La persona no puede acceder a un sistema de trabajo; impacto individual con posible bloqueo de tareas.",
      validated: false, validatedBy: null, validatedAt: null,
    },
  },
  {
    id: "TK-1041",
    subject: "Impresora de recepción no imprime",
    description: "La cola de impresión queda detenida. El equipo de recepción no puede imprimir comprobantes.",
    requester: "Mateo Rojas",
    email: "mateo.rojas@empresa.local",
    category: "Hardware",
    type: "Incidente",
    affectedSystem: "Equipo de usuario",
    priority: "P3",
    status: "Esperando usuario",
    assignee: "Sofía Torres",
    createdAt: hoursAgo(28),
    updatedAt: hoursAgo(4),
    history: [
      { id: "h-1041-1", date: hoursAgo(28), author: "Mateo Rojas", message: "Ticket registrado desde el portal.", kind: "system" },
      { id: "h-1041-2", date: hoursAgo(4), author: "Sofía Torres", message: "Solicité confirmar si el problema ocurre en otros equipos.", kind: "comment" },
    ],
    aiSuggestion: {
      category: "Hardware", type: "Incidente", affectedSystem: "Equipo de usuario", priority: "P3",
      justification: "Falla localizada en un periférico; el impacto parece limitado a un área.",
      validated: true, validatedBy: "Sofía Torres", validatedAt: hoursAgo(25),
    },
  },
  {
    id: "TK-1040",
    subject: "Solicitud de acceso al correo corporativo",
    description: "Una persona recién incorporada requiere habilitar su cuenta institucional.",
    requester: "Valentina Pérez",
    email: "valentina.perez@empresa.local",
    category: "Correo",
    type: "Solicitud de servicio",
    affectedSystem: "Correo corporativo",
    priority: "P4",
    status: "Abierto",
    assignee: "Sin asignar",
    createdAt: hoursAgo(52),
    updatedAt: hoursAgo(52),
    history: [
      { id: "h-1040-1", date: hoursAgo(52), author: "Valentina Pérez", message: "Ticket registrado desde el portal.", kind: "system" },
    ],
    aiSuggestion: {
      category: "Correo", type: "Solicitud de servicio", affectedSystem: "Correo corporativo", priority: "P4",
      justification: "Solicitud planificada sin una interrupción de servicio reportada.",
      validated: false, validatedBy: null, validatedAt: null,
    },
  },
  {
    id: "TK-1039",
    subject: "Intermitencia de red en el área de operaciones",
    description: "Varias estaciones pierden conexión por momentos y las consultas al sistema se interrumpen.",
    requester: "Jorge Paredes",
    email: "jorge.paredes@renafipse.ec",
    category: "Red y conectividad",
    type: "Incidente",
    affectedSystem: "Red Interna",
    priority: "P1",
    status: "Asignado",
    assignee: "Carlos Méndez",
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(1),
    history: [
      { id: "h-1039-1", date: hoursAgo(8), author: "Jorge Paredes", message: "Ticket registrado desde el portal.", kind: "system" },
      { id: "h-1039-2", date: hoursAgo(7), author: "Carlos Méndez", message: "Se confirma afectación en varias estaciones; se coordina el diagnóstico con infraestructura.", kind: "comment" },
    ],
    aiSuggestion: {
      category: "Red y conectividad", type: "Incidente", affectedSystem: "Red Interna", priority: "P1",
      justification: "La intermitencia afecta a varias estaciones y puede interrumpir procesos operativos.",
      validated: true, validatedBy: "Carlos Méndez", validatedAt: hoursAgo(7),
    },
  },
  {
    id: "TK-1038",
    subject: "Acceso al ERP habilitado para nueva incorporación",
    description: "Se verificó la cuenta institucional y se completó el acceso solicitado al sistema.",
    requester: "Daniela Cárdenas",
    email: "daniela.cardenas@renafipse.ec",
    category: "Accesos y cuentas",
    type: "Acceso / Permisos",
    affectedSystem: "ERP Institucional",
    priority: "P2",
    status: "Resuelto",
    assignee: "Sofía Torres",
    createdAt: hoursAgo(42),
    updatedAt: hoursAgo(12),
    history: [
      { id: "h-1038-1", date: hoursAgo(42), author: "Daniela Cárdenas", message: "Ticket registrado desde el portal.", kind: "system" },
      { id: "h-1038-2", date: hoursAgo(40), author: "Sofía Torres", message: "Se verificaron los datos de la cuenta con el área responsable.", kind: "comment" },
      { id: "h-1038-3", date: hoursAgo(12), author: "Sofía Torres", message: "Acceso habilitado y confirmado con la persona solicitante.", kind: "system" },
    ],
    aiSuggestion: {
      category: "Accesos y cuentas", type: "Acceso / Permisos", affectedSystem: "ERP Institucional", priority: "P2",
      justification: "La solicitud requiere habilitar una cuenta de acceso individual.",
      validated: true, validatedBy: "Sofía Torres", validatedAt: hoursAgo(40),
    },
  },
  {
    id: "TK-1037",
    subject: "Orientación sobre configuración de correo",
    description: "La persona solicitante requiere una guía para configurar el correo institucional en un dispositivo autorizado.",
    requester: "Elena Morales",
    email: "elena.morales@renafipse.ec",
    category: "Correo institucional",
    type: "Consulta técnica",
    affectedSystem: "Correo Corporativo",
    priority: "P4",
    status: "Cerrado",
    assignee: "Carlos Méndez",
    createdAt: hoursAgo(76),
    updatedAt: hoursAgo(48),
    history: [
      { id: "h-1037-1", date: hoursAgo(76), author: "Elena Morales", message: "Ticket registrado desde el portal.", kind: "system" },
      { id: "h-1037-2", date: hoursAgo(72), author: "Carlos Méndez", message: "Se compartieron instrucciones de configuración y verificación.", kind: "comment" },
      { id: "h-1037-3", date: hoursAgo(48), author: "Carlos Méndez", message: "La persona confirmó el funcionamiento; ticket cerrado.", kind: "system" },
    ],
    aiSuggestion: {
      category: "Correo institucional", type: "Consulta técnica", affectedSystem: "Correo Corporativo", priority: "P4",
      justification: "Consulta de orientación sin interrupción de servicio reportada.",
      validated: true, validatedBy: "Carlos Méndez", validatedAt: hoursAgo(72),
    },
  },
];

function readTickets() {
  const currentStored = localStorage.getItem(STORAGE_KEY);
  const legacyStored = currentStored === null ? localStorage.getItem(LEGACY_STORAGE_KEY) : null;
  const stored = currentStored ?? legacyStored;
  if (stored === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTickets));
    return initialTickets;
  }
  let tickets = JSON.parse(stored);
  if (!Array.isArray(tickets)) throw new Error("Los datos locales de tickets tienen un formato inválido.");
  const baselineIds = new Set(["TK-1042", "TK-1041", "TK-1040"]);
  const containsOnlyBaselineTickets = tickets.length > 0 && tickets.every((ticket) => baselineIds.has(ticket.id));
  if (containsOnlyBaselineTickets) {
    const existingIds = new Set(tickets.map((ticket) => ticket.id));
    tickets = [...tickets, ...initialTickets.filter((ticket) => !existingIds.has(ticket.id))];
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  return tickets;
}

function writeTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  return tickets;
}

function makeHistory(author, message, kind = "system") {
  return { id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: new Date().toISOString(), author, message, kind };
}

/** Servicio de tickets persistido en el navegador. */
export const mockTicketsService = {
  async list() {
    return readTickets().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async create(input) {
    const tickets = readTickets();
    const numericIds = tickets.map(({ id }) => Number(id.replace("TK-", ""))).filter(Number.isFinite);
    const ticketNumber = Math.max(1000, ...numericIds) + 1;
    const id = `TK-${ticketNumber}`;
    const createdAt = new Date().toISOString();
    const suggestion = {
      category: input.category,
      type: input.type,
      affectedSystem: input.affectedSystem,
      priority: input.priority,
      justification: "La prioridad sugerida considera el impacto, la urgencia y el alcance reportados. Confirme estos datos con la persona solicitante antes de validar la clasificación.",
      validated: false,
      validatedBy: null,
      validatedAt: null,
    };
    const ticket = {
      ...input, id, status: "Abierto", assignee: "Sin asignar", createdAt, updatedAt: createdAt,
      aiSuggestion: suggestion,
      history: [makeHistory(input.requester, "Ticket registrado desde el portal.", "system")],
    };
    writeTickets([ticket, ...tickets]);
    return ticket;
  },

  async update(id, updates) {
    const tickets = readTickets();
    const current = tickets.find((ticket) => ticket.id === id);
    if (!current) throw new Error(`No se encontró el ticket ${id}.`);
    const updatedAt = new Date().toISOString();
    const history = [...current.history];
    if (updates.historyMessage?.trim()) {
      history.push(makeHistory(updates.author || "Técnico de soporte", updates.historyMessage.trim(), "comment"));
    }
    if (updates.status && updates.status !== current.status) {
      history.push(makeHistory(updates.author || "Técnico de soporte", `Estado actualizado: ${current.status} → ${updates.status}.`));
    }
    if (updates.assignee !== undefined && updates.assignee !== current.assignee) {
      history.push(makeHistory(updates.author || "Técnico de soporte", `Asignación actualizada: ${current.assignee} → ${updates.assignee}.`));
    }
    const fieldLabels = { category: "Categoría", type: "Tipo", affectedSystem: "Sistema afectado", priority: "Prioridad" };
    ["category", "type", "affectedSystem", "priority"].forEach((field) => {
      if (updates[field] !== undefined && updates[field] !== current[field]) {
        history.push(makeHistory(updates.author || "Técnico de soporte", `${fieldLabels[field]} actualizado: ${current[field]} → ${updates[field]}.`));
      }
    });
    if (updates.aiSuggestion?.validated) {
      const action = current.aiSuggestion.validated ? "actualizada y validada" : "revisada y validada";
      history.push(makeHistory(updates.aiSuggestion.validatedBy || "Técnico de soporte", `Sugerencia asistiva ${action} por un técnico.`));
    }
    const ticket = { ...current, ...updates, history, updatedAt };
    delete ticket.historyMessage;
    delete ticket.author;
    writeTickets(tickets.map((item) => item.id === id ? ticket : item));
    return ticket;
  },

  catalogs,
};
