import { useEffect, useMemo, useState } from "react";
import { Check, Pencil, Plus, Search, UserRound, UserRoundX } from "lucide-react";
import DataSourceNotice from "../components/DataSourceNotice";
import PageHeader from "../components/PageHeader";
import { getApiErrorMessage } from "../services/api";
import { ticketsService } from "../services/tickets";
import { usersService } from "../services/users";

const emptyForm = { firstName: "", lastName: "", email: "", password: "", roleId: "", role: "", department: "" };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [source, setSource] = useState("local");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    const [usersResult, rolesResult, ticketsResult] = await Promise.allSettled([
      usersService.list(),
      usersService.listRoles(),
      ticketsService.list(),
    ]);
    const loadErrors = [];
    if (usersResult.status === "fulfilled") {
      setUsers(usersResult.value.users);
    } else {
      loadErrors.push(`No se pudieron cargar los usuarios: ${getApiErrorMessage(usersResult.reason)}`);
    }
    if (rolesResult.status === "fulfilled") setRoles(rolesResult.value.roles);
    else loadErrors.push(`No se pudieron cargar los roles: ${getApiErrorMessage(rolesResult.reason)}`);
    if (ticketsResult.status === "fulfilled") setTickets(ticketsResult.value.tickets);
    else loadErrors.push(`No se pudieron cargar los tickets relacionados: ${getApiErrorMessage(ticketsResult.reason)}`);
    const sources = [usersResult, rolesResult, ticketsResult]
      .filter((result) => result.status === "fulfilled")
      .map((result) => result.value.source);
    setSource(sources.includes("local") ? "local" : "api");
    setError(loadErrors.join(" "));
    setLoading(false);
  }

  useEffect(() => { loadData(); }, []);

  const roleOptions = useMemo(() => [...new Set(users.flatMap((user) => user.roles))], [users]);
  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return users.filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`;
      return (!normalizedQuery || `${fullName} ${user.email} ${user.department} ${user.roles.join(" ")}`.toLocaleLowerCase("es").includes(normalizedQuery)) &&
        (!roleFilter || user.roles.includes(roleFilter)) &&
        (!stateFilter || String(user.active) === stateFilter);
    });
  }, [users, query, roleFilter, stateFilter]);

  function beginCreate() {
    setEditingUser(null);
    setForm({ ...emptyForm, roleId: String(roles[0]?.id ?? ""), role: roles[0]?.name ?? "" });
    setFormError("");
    setShowForm(true);
  }

  function beginEdit(user) {
    setEditingUser(user);
    setForm({ ...emptyForm, firstName: user.firstName, lastName: user.lastName, email: user.email, department: user.department });
    setFormError("");
    setShowForm(true);
  }

  async function saveUser(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setNotice("");
    try {
      if (editingUser) {
        const result = await usersService.update(editingUser, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
        });
        setSource(result.source);
        setNotice("Datos de usuario actualizados.");
      } else {
        const role = roles.find((item) => String(item.id) === form.roleId);
        const result = await usersService.create({
          ...form,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          role: role?.name ?? "",
          roleId: form.roleId || "",
          department: form.department.trim() || "No especificada",
        });
        setSource(result.source);
        setNotice("Usuario registrado.");
      }
      setShowForm(false);
      setEditingUser(null);
      await loadData();
    } catch (saveError) {
      setFormError(getApiErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(user) {
    setError("");
    setNotice("");
    try {
      const result = await usersService.setActive(user, !user.active);
      setSource(result.source);
      setNotice(`${user.firstName} ${user.lastName} ${user.active ? "desactivado" : "activado"}.`);
      await loadData();
    } catch (toggleError) {
      setError(`No se pudo cambiar el estado: ${getApiErrorMessage(toggleError)}`);
    }
  }

  function ticketCounts(user) {
    const fullName = `${user.firstName} ${user.lastName}`.trim();
    return {
      assigned: tickets.filter((ticket) => ticket.assignee === fullName).length,
      reported: tickets.filter((ticket) => ticket.email.toLocaleLowerCase("es") === user.email.toLocaleLowerCase("es")).length,
    };
  }

  const activeCount = users.filter((user) => user.active).length;
  const technicianCount = users.filter((user) => user.roles.some((role) => role.toLocaleLowerCase("es").includes("técnico"))).length;

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="ADMINISTRACIÓN"
        title="Usuarios"
        description="Consulta cuentas, roles y actividad relacionada con la atención de tickets."
        action={<button type="button" className="button-primary" onClick={beginCreate}><Plus size={16} /> Nuevo usuario</button>}
      />
      <DataSourceNotice source={source} />
      <p className="metadata-note">El backend actual no incluye un campo de área/departamento; ese dato complementario se conserva en este navegador.</p>
      {error && <div className="error-banner" role="alert">{error}<button type="button" onClick={loadData}>Reintentar</button></div>}
      {notice && <p className="page-success" role="status">{notice}</p>}

      <section className="user-summary-grid" aria-label="Resumen de usuarios">
        <article className="user-summary-card"><span className="user-summary-icon"><UserRound size={18} /></span><div><span>Usuarios registrados</span><strong>{users.length}</strong></div></article>
        <article className="user-summary-card"><span className="user-summary-icon"><Check size={18} /></span><div><span>Cuentas activas</span><strong>{activeCount}</strong></div></article>
        <article className="user-summary-card"><span className="user-summary-icon"><UserRoundX size={18} /></span><div><span>Técnicos</span><strong>{technicianCount}</strong></div></article>
      </section>

      {showForm && (
        <section className="panel user-form-panel">
          <div className="panel-heading"><div><h2>{editingUser ? "Editar usuario" : "Registrar usuario"}</h2><p>{editingUser ? "Actualiza los datos del perfil." : "Completa los datos de acceso y asigna un rol."}</p></div><button type="button" className="icon-close" onClick={() => setShowForm(false)} aria-label="Cerrar formulario">×</button></div>
          <form className="user-form" onSubmit={saveUser}>
            <div className="form-grid">
              <label>Nombre *<input required maxLength={80} value={form.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} /></label>
              <label>Apellido *<input required maxLength={80} value={form.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} /></label>
              <label className="form-wide">Correo institucional *<input type="email" required disabled={Boolean(editingUser)} value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} /></label>
              {!editingUser && <label>Contraseña inicial *<input type="password" minLength={10} required autoComplete="new-password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} /></label>}
              {!editingUser && <label>Rol<select value={form.roleId} onChange={(event) => setForm((current) => ({ ...current, roleId: event.target.value }))}><option value="">Sin rol asignado</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>}
              {!editingUser && <label className="form-wide">Área / departamento<input maxLength={100} value={form.department} onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))} placeholder="Ej. Soporte Tecnológico" /></label>}
            </div>
            {formError && <p className="inline-error" role="alert">{formError}</p>}
            <div className="form-actions"><button type="button" className="button-secondary" onClick={() => setShowForm(false)}>Cancelar</button><button type="submit" className="button-primary" disabled={saving}>{saving ? "Guardando..." : editingUser ? "Guardar cambios" : "Crear usuario"}</button></div>
          </form>
        </section>
      )}

      <section className="panel users-panel">
        <div className="users-toolbar">
          <label className="knowledge-search"><Search size={17} /><span className="visually-hidden">Buscar usuarios</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, correo o área..." /></label>
          <label><span className="visually-hidden">Filtrar por rol</span><select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="">Todos los roles</option>{roleOptions.map((role) => <option key={role}>{role}</option>)}</select></label>
          <label><span className="visually-hidden">Filtrar por estado</span><select value={stateFilter} onChange={(event) => setStateFilter(event.target.value)}><option value="">Todos los estados</option><option value="true">Activo</option><option value="false">Inactivo</option></select></label>
        </div>
        <div className="users-table-heading"><div><h2>Directorio de usuarios</h2><p>Solicitantes, técnicos y administradores</p></div><span className="activity-count">{visibleUsers.length} usuarios</span></div>
        <div className="table-scroll users-table-scroll">
          <table className="users-table">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Área / departamento</th><th>Tickets reportados</th><th>Asignados</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>{visibleUsers.map((user) => {
              const counts = ticketCounts(user);
              return (
                <tr key={user.id}>
                  <td><strong className="user-name">{user.firstName} {user.lastName}</strong><small className="table-requester">{user.email}</small></td>
                  <td>{user.roles.length ? user.roles.join(", ") : "Sin rol asignado"}</td>
                  <td>{user.department}</td>
                  <td>{counts.reported}</td>
                  <td>{counts.assigned}</td>
                  <td><span className={`user-state ${user.active ? "active" : "inactive"}`}>{user.active ? "Activo" : "Inactivo"}</span></td>
                  <td><div className="user-row-actions"><button type="button" className="table-action" onClick={() => beginEdit(user)} aria-label={`Editar ${user.firstName} ${user.lastName}`}><Pencil size={15} /></button><button type="button" className="table-action" onClick={() => toggleActive(user)}>{user.active ? "Desactivar" : "Activar"}</button></div></td>
                </tr>
              );
            })}</tbody>
          </table>
          {loading && <p className="empty-inline">Cargando usuarios...</p>}
          {!loading && visibleUsers.length === 0 && <p className="empty-inline">No hay usuarios que coincidan con los filtros.</p>}
        </div>
      </section>
    </div>
  );
}
