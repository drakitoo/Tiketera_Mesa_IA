import { api, withLocalFallback } from "./api";
import { mockTicketsService } from "./mock/tickets";

const STORAGE_KEY = "mesa-ayuda-follow-ups-v1";
const LEGACY_STORAGE_KEY = "mesa-ayuda-levantamiento-notas-v1";

function readNotes() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored !== null) {
    const notes = JSON.parse(stored);
    if (!Array.isArray(notes)) throw new Error("El registro local de seguimiento tiene un formato inválido.");
    return notes;
  }

  const legacyValue = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacyValue) {
    const legacy = JSON.parse(legacyValue);
    const migrated = legacy.observations?.trim()
      ? [{
        id: "NOTE-LEGACY",
        ticketId: "",
        type: "Nota de seguimiento",
        author: "Equipo de soporte",
        content: legacy.observations.trim(),
        createdAt: new Date().toISOString(),
      }]
      : [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  return [];
}

export const followUpsService = {
  list() {
    return readNotes().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async add(input) {
    const note = {
      ...input,
      id: `NOTE-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    let source = "local";

    if (input.ticketId) {
      const result = await withLocalFallback(
        async () => {
          const { data } = await api.post(`/api/v1/tickets/${encodeURIComponent(input.ticketId)}/comments`, {
            author: input.author,
            content: input.content,
            comment_type: "internal",
          });
          return data;
        },
        async () => mockTicketsService.update(input.ticketId, {
          historyMessage: `${input.type}: ${input.content}`,
          author: input.author,
        }),
      );
      source = result.source;
    }

    const notes = readNotes();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([note, ...notes]));
    return { note, source: "local", ticketSource: source };
  },
};
