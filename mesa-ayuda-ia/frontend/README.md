# RENAFIPSE — Mesa de Ayuda IA

Frontend responsive para gestionar solicitudes de soporte, documentar conocimiento y consultar indicadores operativos. Está desarrollado con React, Vite, React Router, Axios, Recharts y Lucide.

## Ejecución local

Requiere Node.js 20 o posterior. Desde esta carpeta:

```powershell
npm install
npm run dev
```

La aplicación se sirve en `http://localhost:5173`. En desarrollo, Vite reenvía las rutas de API a `http://localhost:8000` para evitar problemas de CORS. El destino se puede cambiar con `VITE_API_PROXY_TARGET`. Para otros entornos, configura `VITE_API_URL` con el origen de FastAPI.

## Secciones

| Ruta | Sección |
| --- | --- |
| `/dashboard` | Indicadores, distribuciones y actividad reciente |
| `/tickets` | Creación, filtros, asignación, seguimiento, historial y revisión humana de sugerencias |
| `/base-conocimientos` | Búsqueda, lectura y edición de artículos |
| `/usuarios` | Directorio, roles, estado y relación con tickets |
| `/reportes` | Filtros operativos, cumplimiento de SLA y exportación CSV |
| `/configuracion` | Catálogos, SLA y estado de FastAPI, PostgreSQL y Ollama |

`/` redirige al Dashboard y `/prototipo` se conserva como alias de `/tickets` para enlaces anteriores.

## Integración y datos locales

Los contratos de la interfaz se centralizan en `src/types/models.js` y la comunicación HTTP en `src/services/`. Los servicios usan los endpoints disponibles de usuarios (`GET/POST /users`, roles en `/users/roles`, actualización y activación por ID) y dejan preparados los módulos previstos en `/api/v1` para tickets, dashboard, comentarios, base de conocimientos y reportes. La normalización de tickets acepta tanto el contrato preliminar (`subject`, `requester_name`, `request_type`) como respuestas con `title` y códigos de estado.

Hay una diferencia pendiente de resolver entre documentos: el levantamiento acuerda una categoría como texto y más campos de solicitante, mientras `TICKETS_DESIGN.md` define `title` y `category_id`. La creación frontend sigue el contrato del levantamiento; antes de habilitar persistencia real de tickets, el backend debe confirmar el DTO y cómo obtener los IDs de catálogo.

Cuando un endpoint aún no existe o FastAPI no está disponible, los módulos de tickets, usuarios, conocimiento y reportes usan datos guardados en el navegador. La interfaz indica ese origen; los datos locales no se presentan como sincronizados con PostgreSQL. Las áreas/departamentos de usuarios y la configuración se conservan como metadatos locales porque el contrato actual del backend no incluye esos campos. El módulo de Ollama muestra disponibilidad; las sugerencias continúan requiriendo aprobación humana y no ejecutan acciones en infraestructura.

La interfaz respeta la identidad de RENAFIPSE: azul `#004A98`, amarillo `#FADA00`, Montserrat (400, 500 y 700), isotipo en la barra lateral y logo mayor en el encabezado. El control de tema conserva la preferencia en `localStorage`.

Para comprobar la compilación de producción:

```powershell
npm run build
```
