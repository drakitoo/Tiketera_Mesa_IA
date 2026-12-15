from sqlalchemy import select

from app.database.session import SessionLocal
from app.modules.users.infrastructure.models import Permission


INITIAL_PERMISSIONS = [
    ("USER_CREATE", "Crear usuarios"),
    ("USER_READ", "Consultar usuarios"),
    ("USER_UPDATE", "Actualizar usuarios"),
    ("USER_DELETE", "Desactivar usuarios"),

    ("ROLE_CREATE", "Crear roles"),
    ("ROLE_READ", "Consultar roles"),
    ("ROLE_UPDATE", "Actualizar roles"),
    ("ROLE_DELETE", "Eliminar roles"),

    ("PERMISSION_CREATE", "Crear permisos"),
    ("PERMISSION_READ", "Consultar permisos"),
    ("PERMISSION_UPDATE", "Actualizar permisos"),
    ("PERMISSION_DELETE", "Eliminar permisos"),

    ("TICKET_CREATE", "Crear tickets"),
    ("TICKET_READ", "Consultar tickets"),
    ("TICKET_UPDATE", "Actualizar tickets"),
    ("TICKET_ASSIGN", "Asignar tickets"),
    ("TICKET_CLOSE", "Cerrar tickets"),

    ("COMMENT_CREATE", "Crear comentarios"),
    ("COMMENT_READ", "Consultar comentarios"),

    ("HISTORY_READ", "Consultar historial"),

    ("DASHBOARD_READ", "Consultar dashboard"),
]


def seed_permissions():

    db = SessionLocal()

    created_count = 0
    existing_count = 0

    try:

        for code, description in INITIAL_PERMISSIONS:

            statement = select(Permission).where(
                Permission.code == code
            )

            existing_permission = db.scalar(
                statement
            )

            if existing_permission:
                existing_count += 1
                continue

            permission = Permission(
                code=code,
                description=description
            )

            db.add(permission)

            created_count += 1

        db.commit()

        print("Permissions seed completed")
        print(f"Created: {created_count}")
        print(f"Already existing: {existing_count}")

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":
    seed_permissions()