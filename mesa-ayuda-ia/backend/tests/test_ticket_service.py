from types import SimpleNamespace
from unittest.mock import Mock, patch
import pytest
from app.modules.tickets.application.ticket_service import (
    TicketService,
)


def test_create_ticket_successfully():

    # Simular sesión de PostgreSQL
    db = Mock()

    # Simular repositorio
    repository = Mock()

    # Simular estado OPEN
    open_status = SimpleNamespace(
        id=1,
        name="OPEN"
    )

    db.query.return_value.filter.return_value.first.return_value = (
        open_status
    )

    # Simular asignación de ID por PostgreSQL
    def create_ticket_mock(ticket):
        ticket.id = 25
        return ticket

    repository.create.side_effect = create_ticket_mock

    service = TicketService(
        repository=repository,
        db=db
    )

    # Ejecutar creación
    with patch(
        "app.modules.tickets.application.ticket_service.datetime"
    ) as mocked_datetime:

        from datetime import datetime, UTC

        mocked_datetime.now.return_value = datetime(
            2026, 12, 18, 15, 0, tzinfo=UTC
        )

        ticket = service.create_ticket(
            title="Error de conexión",
            description="No se puede acceder al sistema",
            priority_id=2,
            category_id=1,
            created_by=3
        )

    # Verificar código generado
    assert ticket.code == "HD-26-000025"

    # Verificar estado inicial
    assert ticket.status_id == 1

    # Verificar creador
    assert ticket.created_by == 3

    # Verificar guardado del ticket
    repository.create.assert_called_once()

    repository.save.assert_called_once()

    # Verificar historial
    repository.create_history.assert_called_once()

    history = repository.create_history.call_args.args[0]

    assert history.ticket_id == 25
    assert history.user_id == 3
    assert history.action == "TICKET_CREATED"
    assert history.new_value == "HD-26-000025"

    # Verificar transacción
    db.commit.assert_called_once()
    db.rollback.assert_not_called()

    # Verificar actualización del objeto
    db.refresh.assert_called_once_with(ticket)

def test_create_ticket_rollback_when_history_fails():

    db = Mock()
    repository = Mock()

    # Simular estado inicial OPEN
    open_status = SimpleNamespace(
        id=1,
        name="OPEN"
    )

    db.query.return_value.filter.return_value.first.return_value = (
        open_status
    )

    # Simular ID generado por PostgreSQL
    def create_ticket_mock(ticket):
        ticket.id = 25
        return ticket

    repository.create.side_effect = create_ticket_mock

    # Simular error al guardar historial
    repository.create_history.side_effect = RuntimeError(
        "History insertion failed"
    )

    service = TicketService(
        repository=repository,
        db=db
    )

    # Ejecutar servicio y esperar error
    with pytest.raises(
        RuntimeError,
        match="History insertion failed"
    ):

        service.create_ticket(
            title="Error de conexión",
            description="No se puede acceder al sistema",
            priority_id=2,
            category_id=1,
            created_by=3
        )

    # Verificar que se intentó crear el ticket
    repository.create.assert_called_once()

    # Verificar que se intentó registrar historial
    repository.create_history.assert_called_once()

    # Verificar rollback
    db.rollback.assert_called_once()

    # Verificar que NO hubo commit
    db.commit.assert_not_called()

    # Verificar que no se hizo refresh
    db.refresh.assert_not_called()