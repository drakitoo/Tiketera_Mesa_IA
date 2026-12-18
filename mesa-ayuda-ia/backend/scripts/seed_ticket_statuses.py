from sqlalchemy import select

from app.database.session import SessionLocal

from app.modules.tickets.infrastructure.models import (
    TicketStatus,
)


INITIAL_STATUSES = [
    {
        "name": "OPEN",
        "description": "Ticket creado y pendiente de atención",
    },
    {
        "name": "ASSIGNED",
        "description": "Ticket asignado a un técnico",
    },
    {
        "name": "IN_PROGRESS",
        "description": "Ticket en proceso de resolución",
    },
    {
        "name": "WAITING_USER",
        "description": "Esperando respuesta del usuario",
    },
    {
        "name": "RESOLVED",
        "description": "Ticket resuelto",
    },
    {
        "name": "CLOSED",
        "description": "Ticket cerrado",
    },
]


def seed_ticket_statuses():

    db = SessionLocal()

    created = 0
    existing = 0

    try:

        for status_data in INITIAL_STATUSES:

            statement = select(TicketStatus).where(
                TicketStatus.name == status_data["name"]
            )

            status = db.execute(statement).scalar_one_or_none()

            if status:
                existing += 1
                continue

            new_status = TicketStatus(
                name=status_data["name"],
                description=status_data["description"],
            )

            db.add(new_status)
            created += 1

        db.commit()

        print("Ticket statuses seed completed")
        print(f"Created: {created}")
        print(f"Already existing: {existing}")

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":
    seed_ticket_statuses()