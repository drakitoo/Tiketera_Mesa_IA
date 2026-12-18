import pytest

from pydantic import ValidationError

from app.modules.tickets.presentation.schemas import (
    CreateTicketRequest,
)


def test_create_ticket_valid_data():

    ticket = CreateTicketRequest(
        title="Error de conexión",
        description="No se puede acceder al sistema",
        priority_id=2,
        category_id=1
    )

    assert ticket.title == "Error de conexión"
    assert ticket.description == "No se puede acceder al sistema"
    assert ticket.priority_id == 2
    assert ticket.category_id == 1


def test_create_ticket_empty_title():

    with pytest.raises(ValidationError):

        CreateTicketRequest(
            title="   ",
            description="Descripción válida",
            priority_id=2,
            category_id=1
        )


def test_create_ticket_empty_description():

    with pytest.raises(ValidationError):

        CreateTicketRequest(
            title="Título válido",
            description="   ",
            priority_id=2,
            category_id=1
        )


def test_create_ticket_invalid_priority():

    with pytest.raises(ValidationError):

        CreateTicketRequest(
            title="Título válido",
            description="Descripción válida",
            priority_id=0,
            category_id=1
        )


def test_create_ticket_invalid_category():

    with pytest.raises(ValidationError):

        CreateTicketRequest(
            title="Título válido",
            description="Descripción válida",
            priority_id=2,
            category_id=-1
        )


def test_create_ticket_title_too_long():

    with pytest.raises(ValidationError):

        CreateTicketRequest(
            title="A" * 201,
            description="Descripción válida",
            priority_id=2,
            category_id=1
        )


def test_create_ticket_trims_spaces():

    ticket = CreateTicketRequest(
        title="  Error de conexión  ",
        description="  No funciona el sistema  ",
        priority_id=2,
        category_id=1
    )

    assert ticket.title == "Error de conexión"
    assert ticket.description == "No funciona el sistema"