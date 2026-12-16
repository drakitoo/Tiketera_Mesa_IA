import { api, withLocalFallback } from "./api";

const STORAGE_KEY = "mesa-ayuda-knowledge-v1";

const initialArticles = [
  {
    id: "KB-001",
    title: "Recuperación de acceso a sistemas institucionales",
    content: "Verificar la identidad de la persona solicitante y confirmar que su cuenta se encuentre activa. Registrar el sistema afectado y el mensaje de error exacto. Si el bloqueo continúa, escalar al administrador del sistema y documentar el resultado en el historial del ticket.",
    category: "Accesos y cuentas",
    affectedSystem: "ERP Institucional",
    updatedAt: new Date().toISOString(),
    author: "Soporte Tecnológico",
    tags: ["acceso", "cuenta", "ERP"],
  },
  {
    id: "KB-002",
    title: "Diagnóstico inicial de conectividad de red",
    content: "Confirmar si la afectación ocurre en un solo equipo o en varias estaciones. Registrar ubicación, hora de inicio y servicios afectados. Comprobar la conexión física o inalámbrica y comunicar al área responsable si el impacto alcanza a más de una persona.",
    category: "Red y conectividad",
    affectedSystem: "Red Interna",
    updatedAt: new Date().toISOString(),
    author: "Soporte Tecnológico",
    tags: ["red", "conectividad", "diagnóstico"],
  },
  {
    id: "KB-003",
    title: "Atención de incidencias de correo institucional",
    content: "Solicitar la dirección institucional, el dispositivo y la aplicación utilizados. Distinguir problemas de autenticación, envío, recepción o configuración. No solicitar ni registrar contraseñas; documentar únicamente los datos necesarios para el diagnóstico.",
    category: "Correo institucional",
    affectedSystem: "Correo Corporativo",
    updatedAt: new Date().toISOString(),
    author: "Soporte Tecnológico",
    tags: ["correo", "cuenta", "privacidad"],
  },
];

function readArticles() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialArticles));
    return initialArticles;
  }
  const data = JSON.parse(stored);
  if (!Array.isArray(data)) throw new Error("La base de conocimientos local tiene un formato inválido.");
  return data;
}

function saveArticles(articles) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  return articles;
}

function normalizeArticle(article) {
  return {
    id: String(article.id ?? ""),
    title: article.title ?? "",
    content: article.content ?? article.body ?? "",
    category: article.category ?? "",
    affectedSystem: article.affected_system ?? article.affectedSystem ?? "",
    updatedAt: article.updated_at ?? article.updatedAt ?? new Date().toISOString(),
    author: article.author ?? "Equipo de soporte",
    tags: article.tags ?? [],
  };
}

function listFromResponse(data) {
  const items = Array.isArray(data) ? data : data?.items ?? data?.articles;
  if (!Array.isArray(items)) throw new Error("La respuesta de artículos tiene un formato inválido.");
  return items.map(normalizeArticle);
}

export const knowledgeService = {
  async list() {
    const result = await withLocalFallback(
      async () => {
        const { data } = await api.get("/api/v1/knowledge/articles");
        return listFromResponse(data);
      },
      () => readArticles(),
    );
    return { articles: result.data.map(normalizeArticle), source: result.source };
  },

  async save(article) {
    const isNew = !article.id;
    const result = await withLocalFallback(
      async () => {
        const path = "/api/v1/knowledge/articles";
        const request = isNew
          ? api.post(path, article)
          : api.put(`${path}/${encodeURIComponent(article.id)}`, article);
        const { data } = await request;
        return normalizeArticle(data);
      },
      () => {
        const articles = readArticles();
        const saved = normalizeArticle({
          ...article,
          id: article.id || `KB-${String(Date.now()).slice(-6)}`,
          updatedAt: new Date().toISOString(),
        });
        return saveArticles(isNew ? [saved, ...articles] : articles.map((item) => item.id === saved.id ? saved : item)).find((item) => item.id === saved.id);
      },
    );
    return { article: normalizeArticle(result.data), source: result.source };
  },
};
