import { api, isBackendUnavailable } from "./api";

const STORAGE_KEY = "mesa-ayuda-settings-v1";

export const defaultSettings = {
  categories: [
    "Accesos y cuentas",
    "Sistemas / Aplicaciones",
    "Correo institucional",
    "Hardware y periféricos",
    "Red y conectividad",
  ],
  priorities: ["P1", "P2", "P3", "P4"],
  sla: { P1: 1, P2: 4, P3: 16, P4: 40 },
  ai: { enabled: true, model: "qwen2.5:3b", requireHumanApproval: true },
};

export function readSettings() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return defaultSettings;
  const settings = JSON.parse(stored);
  if (!settings || typeof settings !== "object") throw new Error("La configuración local tiene un formato inválido.");
  return {
    ...defaultSettings,
    ...settings,
    sla: { ...defaultSettings.sla, ...settings.sla },
    ai: { ...defaultSettings.ai, ...settings.ai, requireHumanApproval: true },
  };
}

export function saveSettings(settings) {
  const safeSettings = {
    ...settings,
    ai: { ...settings.ai, requireHumanApproval: true },
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSettings));
  return safeSettings;
}

export async function checkServiceHealth() {
  const [apiStatus, databaseStatus, ollamaStatus] = await Promise.all([
    api.get("/auth/health").then(({ data }) => ({ state: "connected", detail: data.status ?? "Disponible" }))
      .catch((error) => {
        if (!isBackendUnavailable(error)) return { state: "error", detail: error.message };
        return { state: "offline", detail: "No disponible" };
      }),
    api.get("/db-test").then(({ data }) => ({ state: data.database === "connected" ? "connected" : "error", detail: data.database ?? "Sin respuesta" }))
      .catch((error) => {
        if (!isBackendUnavailable(error)) return { state: "error", detail: error.message };
        return { state: "offline", detail: "No disponible" };
      }),
    fetch("http://localhost:11434/api/tags", { signal: AbortSignal.timeout(3000) })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)))
      .then((data) => ({ state: "connected", detail: `${data.models?.length ?? 0} modelos disponibles` }))
      .catch(() => ({ state: "offline", detail: "No disponible" })),
  ]);
  return { api: apiStatus, database: databaseStatus, ollama: ollamaStatus };
}
