import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Headphones,
  RefreshCw,
  TicketCheck,
  Timer,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DataSourceNotice from "../components/DataSourceNotice";
import RecentActivity from "../components/RecentActivity";
import StatCard from "../components/StatCard";
import { getApiErrorMessage } from "../services/api";
import { fetchDashboardStats } from "../services/dashboard";

const statusLabels = {
  open: "Abiertos",
  assigned: "Asignados",
  in_progress: "En proceso",
  waiting_user: "Esperando usuario",
  resolved: "Resueltos",
  closed: "Cerrados",
};
const statusColors = ["#004A98", "#FADA00", "#3978b9", "#c89b00", "#047857", "#64748b"];
const priorityColors = { P1: "#991b1b", P2: "#b77900", P3: "#004A98", P4: "#64748b" };
const formatTooltip = (value) => [`${value} tickets`, "Cantidad"];

function LoadingDashboard() {
  return (
    <div className="state-card">
      <span className="spinner" />
      <strong>Cargando indicadores</strong>
      <span>Estamos consultando la actividad de la mesa de ayuda.</span>
    </div>
  );
}

function formatMinutes(value) {
  if (value === null || value === undefined) return "Sin datos";
  if (value < 60) return `${value} min`;
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

function formatHours(value) {
  if (value === null || value === undefined) return "Sin datos";
  return value < 24 ? `${value} h` : `${Math.floor(value / 24)} d ${Math.round(value % 24)} h`;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setStats(await fetchDashboardStats());
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  if (loading && !stats) return <LoadingDashboard />;

  const statusData = stats?.tickets_by_status ?? [];
  const priorityData = stats?.tickets_by_priority ?? [];
  const categoryData = stats?.tickets_by_category ?? [];
  const weeklyData = stats?.tickets_created_last_seven_days ?? [];
  const statusTotal = statusData.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <div className="dashboard-content">
      <div className="welcome-row">
        <div>
          <p className="welcome-kicker">VISTA GENERAL</p>
          <h2>Hola, Administrador</h2>
          <p className="welcome-copy">Indicadores y actividad de la mesa de ayuda.</p>
        </div>
        <button type="button" className="refresh-button" onClick={loadStats} disabled={loading}>
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          {loading ? "Actualizando..." : "Actualizar datos"}
        </button>
      </div>

      <DataSourceNotice source={stats?.source} />
      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={18} /><span>{error}</span>
          <button type="button" onClick={loadStats}>Reintentar</button>
        </div>
      )}

      <section className="stats-grid" aria-label="Indicadores principales">
        <StatCard title="Tickets abiertos" value={stats?.open_tickets ?? 0} icon={Headphones} tone="blue" caption="Abiertos, asignados o esperando" />
        <StatCard title="En proceso" value={stats?.in_progress_tickets ?? 0} icon={Clock3} tone="amber" caption="En atención por el equipo" />
        <StatCard title="Resueltos" value={stats?.resolved_tickets ?? 0} icon={CheckCircle2} tone="green" caption="Resueltos o cerrados" />
        <StatCard title="Primera respuesta" value={formatMinutes(stats?.average_first_response_minutes)} icon={Timer} tone="violet" caption="Promedio registrado" />
        <StatCard title="Tiempo de atención" value={formatHours(stats?.average_resolution_hours)} icon={TicketCheck} tone="blue" caption="Promedio hasta resolución" />
        <StatCard title="Total de tickets" value={stats?.total_tickets ?? 0} icon={AlertCircle} tone="amber" caption="En el periodo disponible" />
      </section>

      {stats?.total_tickets === 0 && (
        <div className="empty-dashboard"><TicketCheck size={25} /><div><strong>Aún no hay tickets</strong><span>Al registrar solicitudes, sus indicadores aparecerán aquí.</span></div></div>
      )}

      <section className="charts-grid" aria-label="Distribución de tickets">
        <article className="panel chart-panel status-chart-panel">
          <div className="panel-heading"><div><h2>Tickets por estado</h2><p>Distribución actual de solicitudes</p></div><span className="chart-total">{stats?.total_tickets ?? 0} <small>total</small></span></div>
          <div className="status-chart-body">
            <div className="donut-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="88%" paddingAngle={3} stroke="none">
                    {statusData.map((entry, index) => <Cell key={entry.name} fill={statusColors[index % statusColors.length]} />)}
                  </Pie>
                  <Tooltip formatter={formatTooltip} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><strong>{statusTotal}</strong><span>tickets</span></div>
            </div>
            <div className="legend-list">
              {statusData.map((item, index) => (
                <div className="legend-item" key={item.name}><span className="legend-dot" style={{ backgroundColor: statusColors[index % statusColors.length] }} /><span>{statusLabels[item.name] || item.name}</span><strong>{item.value}</strong></div>
              ))}
            </div>
          </div>
        </article>

        <article className="panel chart-panel priority-chart-panel">
          <div className="panel-heading"><div><h2>Tickets por prioridad</h2><p>Nivel de atención requerido</p></div></div>
          <div className="priority-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#d1d5db" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 13 }} dy={10} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 13 }} />
                <Tooltip formatter={formatTooltip} cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="value" name="Tickets" radius={[5, 5, 0, 0]} maxBarSize={38}>
                  {priorityData.map((item) => <Cell key={item.name} fill={priorityColors[item.name] ?? "#004A98"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel chart-panel weekly-chart-panel">
          <div className="panel-heading"><div><h2>Tickets creados</h2><p>Actividad de los últimos siete días</p></div><span className="weekly-badge">Últimos 7 días</span></div>
          <div className="weekly-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#d1d5db" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 13 }} dy={10} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 13 }} />
                <Tooltip formatter={formatTooltip} cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="total" name="Tickets" fill="#004A98" radius={[4, 4, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel chart-panel category-chart-panel">
          <div className="panel-heading"><div><h2>Tickets por categoría</h2><p>Volumen por tipo de solicitud</p></div></div>
          {categoryData.length ? (
            <div className="category-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 12, left: 16, bottom: 0 }}>
                  <CartesianGrid stroke="#d1d5db" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" width={145} axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
                  <Tooltip formatter={formatTooltip} cursor={{ fill: "#f3f4f6" }} />
                  <Bar dataKey="value" name="Tickets" fill="#004A98" radius={[0, 4, 4, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="empty-inline">No hay categorías registradas.</div>}
        </article>
      </section>
      <RecentActivity items={stats?.recent_activity ?? []} />
    </div>
  );
}
