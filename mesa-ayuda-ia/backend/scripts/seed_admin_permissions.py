from sqlalchemy import select

from app.database.session import SessionLocal

from app.modules.users.infrastructure.models import (
    Role,
    Permission,
    RolePermission,
)


def seed_admin_permissions():

    db = SessionLocal()

    created_count = 0
    existing_count = 0

    try:
        # Buscar rol ADMIN
        admin_role = db.scalar(
            select(Role).where(
                Role.name == "ADMIN"
            )
        )

        if admin_role is None:
            raise ValueError(
                "ADMIN role not found"
            )

        # Obtener todos los permisos
        permissions = db.scalars(
            select(Permission)
        ).all()

        # Verificar asignaciones existentes
        for permission in permissions:

            existing_assignment = db.scalar(
                select(RolePermission).where(
                    RolePermission.role_id == admin_role.id,
                    RolePermission.permission_id == permission.id
                )
            )

            if existing_assignment:
                existing_count += 1
                continue

            role_permission = RolePermission(
                role_id=admin_role.id,
                permission_id=permission.id
            )

            db.add(role_permission)

            created_count += 1

        db.commit()

        print("ADMIN permissions seed completed")
        print(f"Created: {created_count}")
        print(f"Already existing: {existing_count}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_admin_permissions()