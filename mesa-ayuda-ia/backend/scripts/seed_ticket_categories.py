from sqlalchemy import select

from app.database.session import SessionLocal

from app.modules.tickets.infrastructure.models import (
    Category,
)


INITIAL_CATEGORIES = [
    {
        "name": "Hardware",
        "description": "Problemas relacionados con equipos físicos",
    },
    {
        "name": "Software",
        "description": "Problemas relacionados con aplicaciones y programas",
    },
    {
        "name": "Redes",
        "description": "Problemas de conectividad y redes",
    },
    {
        "name": "Correo",
        "description": "Problemas con el correo electrónico",
    },
    {
        "name": "Accesos",
        "description": "Problemas de autenticación y acceso a sistemas",
    },
    {
        "name": "Base de Datos",
        "description": "Problemas relacionados con bases de datos",
    },
    {
        "name": "Otros",
        "description": "Solicitudes que no pertenecen a las categorías anteriores",
    },
]


def seed_ticket_categories():

    db = SessionLocal()

    created = 0
    existing = 0

    try:

        for category_data in INITIAL_CATEGORIES:

            statement = select(Category).where(
                Category.name == category_data["name"]
            )

            category = db.execute(statement).scalar_one_or_none()

            if category:
                existing += 1
                continue

            new_category = Category(
                name=category_data["name"],
                description=category_data["description"],
            )

            db.add(new_category)
            created += 1

        db.commit()

        print("Ticket categories seed completed")
        print(f"Created: {created}")
        print(f"Already existing: {existing}")

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":
    seed_ticket_categories()