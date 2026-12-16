import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Database, RefreshCw, Save, Server, Sparkles } from "lucide-react";
import DataSourceNotice from "../components/DataSourceNotice";
import PageHeader from "../components/PageHeader";
import { checkServiceHealth, defaultSettings, readSettings, saveSettings } from "../services/settings";

const serviceLabels = [
  { key: "api", title: "FastAPI", detail: "API REST de la mesa de ayuda", icon: Server },
  { key: "database", title: "PostgreSQL", detail: "Persistencia de usuarios y tickets", icon: Database },
  { key: "ollama", title: "Ollama", detail: "Asistencia de IA local", icon: Sparkles },
];

export default function Configuration() {
  const [settings, setSettings] = useState(defaultSettings);
  const [categoryText, setCategoryText] = useState(defaultSettings.categories.join("\n"));
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [settingsError, setSettingsError] = useState("");

  async function refreshHealth() {
    setChecking(true);
    setError("");
    try {
      setHealth(await checkServiceHealth());
    } catch (healthError) {
      setError(healthError.message || "No se pudo consultar el estado de los servicios.");
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    try {
      const current = readSettings();
      setSettings(current);
      setCategoryText(current.categories.join("\n"));
    } catch (settingsError) {
      setSettingsError(settingsError.message || "No se pudo leer la configuración local.");
    }
    refreshHealth();
  }, []);

  function updateSla(priority, value) {
    setSettings((current) => ({ ...current, sla: { ...current.sla, [priority]: Number(value) } }));
  }

  function save() {
    try {
      const categories = categoryText.split("\n").map((category) => category.trim()).filter(Boolean);
      if (!categories.length || new Set(categories).size !== categories.length) {
        throw new Error("Incluye al menos una categoría y evita valores duplicados.");
      }
      const nextSettings = { ...settings, categories };
      const invalidSla = nextSettings.priorities.some((priority) => !Number.isFinite(nextSettings.sla[priority]) || nextSettings.sla[priority] <= 0);
      if (invalidSla) throw new Error("Cada prioridad debe tener un objetivo de horas mayor que cero.");
      if (!nextSettings.ai.model.trim()) throw new Error("Indica el nombre del modelo de Ollama.");
      saveSettings(nextSettings);
      setSettings(readSettings());
      setCategoryText(readSettings().categories.join("\n"));
      setNotice("Configuración guardada en este navegador.");
      setError("");
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar la configuración.");
    }
  }

  function reset() {
    try {
      saveSettings(defaultSettings);
      setSettings(readSettings());
      setCategoryText(defaultSettings.categories.join("\n"));
      setNotice("Valores iniciales restaurados en este navegador.");
      setError("");
    } catch (resetError) {
      setError(resetError.message || "No se pudieron restablecer los valores iniciales.");
    }
  }

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="ADMINISTRACIÓN"
        title="Configuración"
        description="Parámetros de operación, niveles de atención y estado de los servicios."
        action={<button type="button" className="button-primary" onClick={save}><Save size={16} /> Guardar cambios</button>}
      />
      <DataSourceNotice source="local" message="La configuración se conserva en este navegador; el backend actual aún no expone un endpoint de parámetros." />
      {notice && <p className="page-success" role="status">{notice}</p>}
      {error && <div className="error-banner" role="alert">{error}</div>}
      {settingsError && <div className="error-banner" role="alert">{settingsError}</div>}

      <section className="panel service-health-panel">
        <div className="panel-heading"><div><h2>Conexiones</h2><p>Disponibilidad observada desde esta sesión del navegador.</p></div><button type="button" className="button-secondary health-refresh" onClick={refreshHealth} disabled={checking}><RefreshCw size={15} className={checking ? "spin" : ""} /> Actualizar estado</button></div>
        <div className="service-health-grid">
          {serviceLabels.map(({ key, title, detail, icon: Icon }) => {
            const state = health?.[key];
            const isConnected = state?.state === "connected";
            return (
              <article className="service-health-card" key={key}>
                <span className={`service-icon ${isConnected ? "connected" : "disconnected"}`}><Icon size={18} /></span>
                <div className="service-health-copy"><strong>{title}</strong><span>{detail}</span><small>{state?.detail ?? (checking ? "Consultando..." : "No consultado")}</small></div>
                <span className={`service-state ${isConnected ? "connected" : state?.state === "error" ? "error" : "disconnected"}`}>{isConnected ? <><CheckCircle2 size={14} /> Disponible</> : <><CircleAlert size={14} /> {state?.state === "error" ? "Error" : "No disponible"}</>}</span>
              </article>
            );
          })}
        </div>
        <p className="service-health-note">FastAPI y PostgreSQL usan el origen configurado en <code>VITE_API_URL</code>. Ollama se consulta en <code>http://localhost:11434</code>.</p>
      </section>

      <section className="configuration-grid">
        <article className="panel configuration-panel">
          <div className="panel-heading"><div><h2>Catálogos de atención</h2><p>Valores de referencia utilizados por tickets y reportes.</p></div></div>
          <div className="configuration-catalog">
            <label className="configuration-categories">Categorías (una por línea)<textarea rows="6" value={categoryText} onChange={(event) => setCategoryText(event.target.value)} /></label>
            <div><h3>Prioridades oficiales</h3><div className="configuration-priorities">{settings.priorities.map((priority) => <span className={`priority-chip priority-chip-${priority.toLowerCase()}`} key={priority}>{priority}</span>)}</div><small>Los niveles P1–P4 se mantienen como catálogo institucional.</small></div>
          </div>
        </article>

        <article className="panel configuration-panel">
          <div className="panel-heading"><div><h2>Políticas de atención</h2><p>Objetivo de resolución por nivel de prioridad.</p></div></div>
          <div className="sla-settings">
            {settings.priorities.map((priority) => <label key={priority}><span className={`priority-chip priority-chip-${priority.toLowerCase()}`}>{priority}</span><span>Horas objetivo</span><input type="number" min="1" max="720" value={settings.sla[priority] ?? ""} onChange={(event) => updateSla(priority, event.target.value)} /></label>)}
          </div>
        </article>

        <article className="panel configuration-panel ai-settings-panel">
          <div className="panel-heading"><div><h2>Asistencia inteligente</h2><p>Procesamiento local y supervisión técnica.</p></div><Sparkles size={17} /></div>
          <label className="configuration-switch"><input type="checkbox" checked={settings.ai.enabled} onChange={(event) => setSettings((current) => ({ ...current, ai: { ...current.ai, enabled: event.target.checked } }))} /><span><strong>Asistencia IA habilitada</strong><small>La integración se conecta cuando el servicio local está disponible.</small></span></label>
          <label className="model-field">Modelo Ollama<input value={settings.ai.model} onChange={(event) => setSettings((current) => ({ ...current, ai: { ...current.ai, model: event.target.value } }))} placeholder="qwen2.5:3b" /></label>
          <div className="human-approval"><CheckCircle2 size={17} /><div><strong>Validación humana obligatoria</strong><span>El asistente solo propone. Un técnico debe revisar y aprobar los cambios.</span></div></div>
        </article>
      </section>
      <div className="configuration-footer"><button type="button" className="button-secondary" onClick={reset}>Restablecer valores iniciales</button><button type="button" className="button-primary" onClick={save}><Save size={15} /> Guardar configuración</button></div>
    </div>
  );
}
