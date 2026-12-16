import { api, isBackendUnavailable, withLocalFallback } from "./api";

const USERS_KEY = "mesa-ayuda-users-v1";
const ROLES_KEY = "mesa-ayuda-roles-v1";
const METADATA_KEY = "mesa-ayuda-user-metadata-v1";

const defaultRoles = [
  { id: 1, name: "ADMINISTRADOR", description: "Administración de la mesa de ayuda" },
  { id: 2, name: "TÉCNICO", description: "Atención y seguimiento de tickets" },
  { id: 3, name: "SOLICITANTE", description: "Registro y consulta de solicitudes" },
];

const defaultUsers = [
  { id: "U-001", first_name: "Andrea", last_name: "Díaz", email: "andrea.diaz@renafipse.ec", active: true, roles: ["ADMINISTRADOR"], department: "Soporte Tecnológico" },
  { id: "U-002", first_name: "Carlos", last_name: "Méndez", email: "carlos.mendez@renafipse.ec", active: true, roles: ["TÉCNICO"], department: "Soporte Tecnológico" },
  { id: "U-003", first_name: "Sofía", last_name: "Torres", email: "sofia.torres@renafipse.ec", active: true, roles: ["TÉCNICO"], department: "Infraestructura" },
  { id: "U-004", first_name: "Mateo", last_name: "Rojas", email: "mateo.rojas@renafipse.ec", active: false, roles: ["SOLICITANTE"], department: "Operaciones" },
];

function readLocal(key, fallback) {
  const stored = localStorage.getItem(key);
  if (stored === null) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  const data = JSON.parse(stored);
  if (!Array.isArray(data)) throw new Error("Los datos locales de usuarios tienen un formato inválido.");
  return data;
}

function writeLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

function readMetadata() {
  const stored = localStorage.getItem(METADATA_KEY);
  if (stored === null) return {};
  const metadata = JSON.parse(stored);
  if (!metadata || Array.isArray(metadata) || typeof metadata !== "object") {
    throw new Error("Los metadatos locales de usuarios tienen un formato inválido.");
  }
  return metadata;
}

function normalizeUser(user) {
  const metadata = readMetadata()[String(user.id)] ?? {};
  return {
    id: user.id,
    firstName: user.first_name ?? user.firstName ?? "",
    lastName: user.last_name ?? user.lastName ?? "",
    email: user.email ?? "",
    active: Boolean(user.active),
    roles: Array.isArray(user.roles) && user.roles.length
      ? user.roles.map((role) => typeof role === "string" ? role : role.name)
      : metadata.roles ?? [],
    department: user.department ?? user.area ?? metadata.department ?? "No especificada",
  };
}

export const usersService = {
  async list() {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.get("/users");
        if (!Array.isArray(data)) throw new Error("La respuesta de usuarios tiene un formato inválido.");
        return data.map(normalizeUser);
      },
      async () => readLocal(USERS_KEY, defaultUsers).map(normalizeUser),
    );
    return { users: result.data, source: result.source };
  },

  async listRoles() {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.get("/users/roles");
        if (!Array.isArray(data)) throw new Error("La respuesta de roles tiene un formato inválido.");
        return data;
      },
      () => readLocal(ROLES_KEY, defaultRoles),
    );
    return { roles: result.data, source: result.source };
  },

  async create(input) {
    const localCreate = () => {
      const users = readLocal(USERS_KEY, defaultUsers);
      const user = {
        id: `U-${String(Date.now()).slice(-6)}`,
        first_name: input.firstName,
        last_name: input.lastName,
        email: input.email,
        active: true,
        roles: input.role ? [input.role] : [],
        department: input.department,
      };
      return normalizeUser(writeLocal(USERS_KEY, [user, ...users]));
    };
    let response;
    try {
      const { data } = await api.post("/users", {
          first_name: input.firstName,
          last_name: input.lastName,
          email: input.email,
          password: input.password,
        });
      response = data;
    } catch (error) {
      if (!isBackendUnavailable(error)) throw error;
      return { user: normalizeUser(localCreate()), source: "local" };
    }

    const user = normalizeUser(response);
    if (input.roleId) {
      await api.post(`/users/${encodeURIComponent(user.id)}/roles/${encodeURIComponent(input.roleId)}`);
    }
    const metadata = readMetadata();
    metadata[String(user.id)] = {
      roles: input.role ? [input.role] : [],
      department: input.department || "No especificada",
    };
    localStorage.setItem(METADATA_KEY, JSON.stringify(metadata));
    return {
      user: { ...user, roles: input.role ? [input.role] : [], department: input.department || "No especificada" },
      source: "api",
    };
  },

  async update(user, updates) {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.put(`/users/${encodeURIComponent(user.id)}`, {
          first_name: updates.firstName ?? user.firstName,
          last_name: updates.lastName ?? user.lastName,
        });
        return normalizeUser(data);
      },
      () => {
        const users = readLocal(USERS_KEY, defaultUsers);
        const updated = { ...user, ...updates, first_name: updates.firstName ?? user.firstName, last_name: updates.lastName ?? user.lastName };
        writeLocal(USERS_KEY, users.map((item) => String(item.id) === String(user.id) ? updated : item));
        return normalizeUser(updated);
      },
    );
    return { user: normalizeUser(result.data), source: result.source };
  },

  async setActive(user, active) {
    const result = await withLocalFallback(
      async () => {
        const action = active ? "activate" : "deactivate";
        const { data } = await api.patch(`/users/${encodeURIComponent(user.id)}/${action}`);
        return normalizeUser(data);
      },
      () => {
        const users = readLocal(USERS_KEY, defaultUsers);
        const updated = { ...user, active };
        writeLocal(USERS_KEY, users.map((item) => String(item.id) === String(user.id) ? updated : item));
        return normalizeUser(updated);
      },
    );
    return { user: normalizeUser(result.data), source: result.source };
  },
};
