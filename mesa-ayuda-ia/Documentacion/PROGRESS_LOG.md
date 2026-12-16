# PROGRESS LOG

## Proyecto

**HelpDesk AI - Sistema Inteligente de Mesa de Ayuda**  
**Inicio:** Diciembre de 2026  
**Estado documentado:** después de la auditoría RBAC y la ejecución de 18 pruebas automatizadas aprobadas, antes de iniciar Tickets.

---

## 1. Estado general

| Componente | Estado |
|---|---|
| FastAPI, PostgreSQL, SQLAlchemy, Alembic | ✅ Base implementada |
| Tablas RBAC (`users`, `roles`, `permissions`, `user_roles`, `role_permissions`) | ✅ Creadas |
| Auth JWT básico (`login`, `me`, `health`) | ✅ Funcional |
| CRUD principal Users | ✅ Funcional |
| Roles y Permissions: crear/listar | ✅ Funcional |
| UserRoles y RolePermissions: asignar/retirar | ✅ Funcional |
| Permisos iniciales | ✅ 21 registrados y asociados a ADMIN |
| Autorización RBAC de Users | ✅ 14 rutas auditadas |
| Protección de administrador principal y último ADMIN | ✅ Reglas implementadas y pruebas unitarias |
| Restricciones de asignación y retirada de ADMIN | ✅ Pruebas unitarias de la capa HTTP |
| JWT de cuenta desactivada | ✅ Prueba HTTP con rechazo 401 y reactivación |
| Bloqueo `FOR UPDATE` | ✅ Prueba con dos sesiones; segunda esperó 4,06 s |
| Suite automatizada | ✅ 18 pruebas aprobadas |
| Tickets, Dashboard, IA, Knowledge, WhatsApp | ⏳ Pendientes |

**Alcance:** backend funcional para que otro desarrollador empiece login y administración de usuarios/roles/permisos. No está listo para producción; faltan pruebas integrales y endurecimiento de seguridad.

---

## 2. Tecnologías

- Python 3.13.17
- FastAPI, Swagger/OpenAPI y Uvicorn
- PostgreSQL
- SQLAlchemy 2 y Alembic
- Pydantic
- Passlib/bcrypt
- Python-JOSE/JWT HS256 y HTTPBearer
- pytest 9.2.0

## 3. Arquitectura y archivos trabajados

```text
backend/
├── app/
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── permissions.py
│   ├── database/
│   │   ├── base.py
│   │   ├── models.py
│   │   ├── session.py
│   │   ├── dependencies.py
│   │   └── migrations/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── application/dependencies.py
│   │   │   └── presentation/router.py
│   │   ├── users/
│   │   │   ├── application/
│   │   │   │   ├── user_service.py
│   │   │   │   ├── role_service.py
│   │   │   │   ├── permission_service.py
│   │   │   │   ├── user_role_service.py
│   │   │   │   └── role_permission_service.py
│   │   │   ├── infrastructure/
│   │   │   │   ├── models.py
│   │   │   │   └── repository.py
│   │   │   └── presentation/
│   │   │       ├── router.py
│   │   │       └── schemas.py
│   │   ├── tickets/
│   │   ├── dashboard/
│   │   ├── ai/
│   │   ├── knowledge/
│   │   └── whatsapp/
│   └── main.py
├── scripts/
│   ├── seed_permissions.py
│   ├── seed_admin_permissions.py
│   ├── audit_rbac.py
│   ├── test_role_lock.py
│   └── test_concurrent_role_lock.py
└── tests/
    ├── test_user_role_service.py
    ├── test_user_service.py
    ├── test_auth_dependencies.py
    └── test_privileged_role_assignment.py
```

Estructura resumida de archivos confirmados o trabajados en el chat; no sustituye un listado real del repositorio. Se mantiene la separación `application` / `infrastructure` / `presentation` y, cuando corresponde, `domain`.

## 4. PostgreSQL y migraciones

- Base: `helpdesk`; conexión mediante `DATABASE_URL`.
- `SessionLocal` usa `autocommit=False`, `autoflush=False`.
- `get_db()` abre y cierra sesiones; ahora incluye `rollback()` explícito en excepciones.
- Última migración **comprobada en la conversación**: `baf82899b0a0 (head)`.
- Tablas creadas: `users`, `roles`, `permissions`, `user_roles`, `role_permissions`.
- Relaciones N:M: Users ↔ Roles y Roles ↔ Permissions.
- Modelo User: `id`, `first_name`, `last_name`, `email`, `password_hash`, `active`, `created_at`, `updated_at`.
- Modelo Role: `id`, `name`, `description`, `created_at`, `updated_at`.
- Modelo Permission: `id`, `code`, `description`, `created_at`, `updated_at`.

### Catálogo de permisos

`seed_permissions.py` informó `Created: 20`, `Already existing: 1`; pgAdmin confirmó 21 permisos. `seed_admin_permissions.py` asignó los 21 al rol `ADMIN`.

```text
USER_CREATE USER_READ USER_UPDATE USER_DELETE
ROLE_CREATE ROLE_READ ROLE_UPDATE ROLE_DELETE
PERMISSION_CREATE PERMISSION_READ PERMISSION_UPDATE PERMISSION_DELETE
TICKET_CREATE TICKET_READ TICKET_UPDATE TICKET_ASSIGN TICKET_CLOSE
COMMENT_CREATE COMMENT_READ
HISTORY_READ DASHBOARD_READ
```

Administrador inicial: `admin@helpdesk.com` (usuario ID 1), rol `ADMIN` (ID 2), con 21 permisos. La cuenta se verificó activa. **No conservar credenciales de desarrollo en documentación compartida.**

## 5. Auth y autorización

Funciones: `hash_password()`, `verify_password()`, `create_access_token()`, `decode_access_token()`, `get_current_user()`, `require_permission()`.

- `get_current_user()` verifica JWT, `sub`, existencia y estado `active` en PostgreSQL.
- `require_permission(codigo)` consulta permisos efectivos a través de `user_roles` y `role_permissions` y devuelve 403 si falta el permiso.
- Sin JWT: 401; con permiso: operación autorizada; con JWT válido sin permiso: 403.
- Prueba real: JWT de `prueba.admin@example.com` fue aceptado antes de desactivar, rechazado con **401 `User account is disabled`** después y el usuario fue reactivado.
- No hay evidencia de refresh/logout/revocación de tokens implementados. JWT rechazado por usuario desactivado no equivale a revocación criptográfica.

## 6. Endpoints disponibles

### Auth (3)

| Método | Ruta | Propósito |
|---|---|---|
| GET | `/auth/health` | Salud del módulo |
| POST | `/auth/login` | Login con email y password, devuelve JWT |
| GET | `/auth/me` | Datos del usuario autenticado |

### Users/RBAC (14)

| Método | Ruta | Permiso |
|---|---|---|
| POST | `/users` | `USER_CREATE` |
| GET | `/users` | `USER_READ` |
| GET | `/users/{user_id}` | `USER_READ` |
| PUT | `/users/{user_id}` | `USER_UPDATE` |
| PATCH | `/users/{user_id}/activate` | `USER_UPDATE` |
| PATCH | `/users/{user_id}/deactivate` | `USER_DELETE` |
| POST | `/users/roles` | `ROLE_CREATE` |
| GET | `/users/roles` | `ROLE_READ` |
| POST | `/users/permissions` | `PERMISSION_CREATE` |
| GET | `/users/permissions` | `PERMISSION_READ` |
| POST | `/users/{user_id}/roles/{role_id}` | `ROLE_UPDATE` |
| DELETE | `/users/{user_id}/roles/{role_id}` | `ROLE_UPDATE` |
| POST | `/users/roles/{role_id}/permissions/{permission_id}` | `PERMISSION_UPDATE` |
| DELETE | `/users/roles/{role_id}/permissions/{permission_id}` | `PERMISSION_UPDATE` |

**Total: 17 endpoints principales (3 + 14).** No incluye rutas auxiliares ni endpoints de Tickets pendientes.

## 7. Reglas y mejoras de seguridad

- Se corrigió un `POST /users` duplicado que permitía crear usuarios sin JWT.
- Se corrigió la falta de RBAC en `PATCH /users/{user_id}/deactivate`.
- Se corrigió un doble decorador en `DELETE /users/{user_id}/roles/{role_id}`.
- Se restauró `UserRepository.save()` utilizado por activación/desactivación.
- No se permite desactivar `admin@helpdesk.com`.
- No se permite retirar la última asignación ADMIN activa ni desactivar al último administrador activo según reglas de servicio.
- Asignar o retirar el rol ADMIN requiere `ROLE_UPDATE` y pertenecer al rol `ADMIN` (regla adicional en router).
- `UserRoleService.assign_role()` y `remove_role()` usan `get_role_for_update()` para coordinar cambios sobre el mismo rol.
- Se probó SQL `SELECT ... FOR UPDATE` y bloqueo real entre dos sesiones: segunda esperó **4,06 segundos** hasta `ROLLBACK` de la primera.
- El protocolo concurrente aún debe revisarse de extremo a extremo para operaciones cruzadas y despliegue productivo.

## 8. Pruebas y auditoría

Última ejecución compartida:

```text
python -m pytest tests/ -v
18 passed in 0.69s

python -m scripts.audit_rbac
Total endpoints: 14
Duplicate routes: []
```

Desglose:

| Archivo | Pruebas |
|---|---:|
| `test_user_role_service.py` | 6 |
| `test_user_service.py` | 4 |
| `test_auth_dependencies.py` | 4 |
| `test_privileged_role_assignment.py` | 4 |
| **Total** | **18** |

Auditoría: 14 rutas, cada una con `permission_checker` y código requerido correcto. Las pruebas de endpoints de privilegios usan mocks, por lo que no equivalen a una suite HTTP de integración completa.

## 9. Preparación para frontend

**Ya se puede desarrollar** login, sesión, perfil y pantallas administrativas para usuarios, roles y permisos. **No están disponibles** APIs de Tickets, Dashboard, IA, Knowledge ni WhatsApp.

Recomendaciones para el traspaso:

1. Compartir código mediante repositorio privado y un `.env.example` sin secretos.
2. Ejecutar el backend con su base PostgreSQL y migraciones; no compartir contraseñas ni `SECRET_KEY` real.
3. Compartir Swagger `/docs` y OpenAPI `/openapi.json` del backend ejecutado para confirmar esquemas y códigos exactos.
4. Verificar CORS si frontend web y backend usan orígenes distintos; configurar orígenes permitidos explícitos.
5. Acordar la URL del backend accesible desde el equipo del frontend; `127.0.0.1` solo apunta al propio equipo.
6. Mantener el frontend desacoplado del módulo Tickets hasta disponer de sus endpoints.

Consultar el documento complementario `FRONTEND_API_GUIDE.md`.

## 10. Pendientes y siguiente sprint

### Antes de producción

- Pruebas HTTP de integración para operaciones privilegiadas y casos de error.
- Política centralizada de autorización privilegiada, no solo en routers.
- Endurecimiento transaccional ante operaciones administrativas simultáneas.
- Gestión de excepciones consistente (`401`, `403`, `404`, `409`).
- Gestión segura de tokens, logout/refresh si se mantienen en el alcance, secretos y CORS.
- Revisión de cuentas y datos de prueba.

### Próximo módulo: Tickets

Revisar `DATABASE_DESIGN.md` y luego avanzar por etapas:

```text
ticket_statuses
ticket_priorities
categories
tickets
ticket_comments
ticket_history
```

Después: Dashboard, IA, Knowledge Base y WhatsApp.

---

**Resumen:** Base de backend y RBAC operativa, 17 endpoints principales, 21 permisos y 18 pruebas automatizadas aprobadas. El frontend puede comenzar por Auth y administración. El núcleo Tickets permanece pendiente.
