from sqlalchemy.orm import Session

from app.modules.tickets.infrastructure.models import (
    Ticket,
    TicketHistory,
    TicketPriority,
    Category,
)

from app.modules.users.infrastructure.models import User

class TicketRepository:

    def __init__(
        self,
        db: Session
    ):
        self.db = db

    def get_by_id(
        self,
        ticket_id: int
    ) -> Ticket | None:

        return (
            self.db.query(Ticket)
            .filter(
                Ticket.id == ticket_id
            )
            .first()
        )

    def get_by_code(
        self,
        code: str
    ) -> Ticket | None:

        return (
            self.db.query(Ticket)
            .filter(
                Ticket.code == code
            )
            .first()
        )

    def get_all(
        self
    ) -> list[Ticket]:

        return (
            self.db.query(Ticket)
            .all()
        )

    def get_by_creator(
        self,
        user_id: int
    ) -> list[Ticket]:

        return (
            self.db.query(Ticket)
            .filter(
                Ticket.created_by == user_id
            )
            .all()
        )

    def get_by_assignee(
        self,
        user_id: int
    ) -> list[Ticket]:

        return (
            self.db.query(Ticket)
            .filter(
                Ticket.assigned_to == user_id
            )
            .all()
        )

    def create(
        self,
        ticket: Ticket
    ) -> Ticket:

        self.db.add(ticket)

        self.db.flush()

        return ticket

    def save(
        self,
        ticket: Ticket
    ) -> Ticket:

        self.db.flush()

        return ticket

    def create_history(
        self,
        history: TicketHistory
    ) -> TicketHistory:

        self.db.add(history)

        self.db.flush()

        return history


    def get_priority_by_id(
        self,
        priority_id: int
    ) -> TicketPriority | None:

        return (
            self.db.query(TicketPriority)
            .filter(TicketPriority.id == priority_id)
            .first()
        )

    def get_category_by_id(
        self,
        category_id: int
    ) -> Category | None:

        return (
            self.db.query(Category)
            .filter(Category.id == category_id)
            .first()
        )

    def get_user_by_id(
        self,
        user_id: int
    ) -> User | None:

        return (
            self.db.query(User)
            .filter(User.id == user_id)
            .first()
        )