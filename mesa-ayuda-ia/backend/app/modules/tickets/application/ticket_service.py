from datetime import UTC, datetime
from uuid import uuid4

from sqlalchemy.orm import Session

from app.modules.tickets.infrastructure.models import (
    Ticket,
    TicketHistory,
)

from app.modules.tickets.infrastructure.repository import (
    TicketRepository,
)


class TicketService:

    def __init__(
        self,
        repository: TicketRepository,
        db: Session
    ):
        self.repository = repository
        self.db = db

    def create_ticket(
        self,
        title: str,
        description: str,
        priority_id: int,
        category_id: int,
        created_by: int
    ) -> Ticket:

        # Fecha de creación en UTC
        now = datetime.now(UTC)

        # Código provisional único
        temporary_code = f"TMP-{uuid4().hex[:16]}"

        try:

            # Buscar estado inicial OPEN
            from app.modules.tickets.infrastructure.models import (
                TicketStatus,
            )

            open_status = (
                self.db.query(TicketStatus)
                .filter(TicketStatus.name == "OPEN")
                .first()
            )

            if not open_status:
                raise ValueError(
                    "Initial ticket status OPEN not found"
                )

            # Crear ticket
            ticket = Ticket(
                code=temporary_code,
                title=title,
                description=description,
                status_id=open_status.id,
                priority_id=priority_id,
                category_id=category_id,
                created_by=created_by,
                assigned_to=None,
                created_at=now,
                updated_at=now,
            )

            # Obtener ID sin confirmar transacción
            ticket = self.repository.create(ticket)

            # Generar código definitivo
            year = now.strftime("%y")

            ticket.code = (
                f"HD-{year}-{ticket.id:06d}"
            )

            self.repository.save(ticket)

            # Registrar auditoría inicial
            history = TicketHistory(
                ticket_id=ticket.id,
                user_id=created_by,
                action="TICKET_CREATED",
                old_value=None,
                new_value=ticket.code,
                created_at=now,
            )

            self.repository.create_history(history)

            # Confirmar ticket e historial juntos
            self.db.commit()

            self.db.refresh(ticket)

            return ticket

        except Exception:

            self.db.rollback()

            raise