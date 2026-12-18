from sqlalchemy import select

from app.database.session import SessionLocal

from app.modules.tickets.infrastructure.models import (
    TicketPriority,
)


INITIAL_PRIORITIES = [
    {
        "name": "P1",
        "level": 1,
        "description": "Crítica",
    },
    {
        "name": "P2",
        "level": 2,
        "description": "Alta",
    },
    {
        "name": "P3",
        "level": 3,
        "description": "Media",
    },
    {
        "name": "P4",
        "level": 4,
        "description": "Baja",
    },
]


def seed_ticket_priorities():

    db = SessionLocal()

    created = 0
    existing = 0

    try:

        for priority_data in INITIAL_PRIORITIES:

            statement = select(TicketPriority).where(
                TicketPriority.name == priority_data["name"]
            )

            priority = db.execute(statement).scalar_one_or_none()

            if priority:
                existing += 1
                continue

            new_priority = TicketPriority(
                name=priority_data["name"],
                level=priority_data["level"],
                description=priority_data["description"],
            )

            db.add(new_priority)
            created += 1

        db.commit()

        print("Ticket priorities seed completed")
        print(f"Created: {created}")
        print(f"Already existing: {existing}")

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":
    seed_ticket_priorities()