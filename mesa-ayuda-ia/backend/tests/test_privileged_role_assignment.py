from types import SimpleNamespace
from unittest.mock import Mock, patch

import pytest

from fastapi import HTTPException

from app.modules.users.presentation.router import (
    assign_role,
    remove_role,
)


def test_non_admin_cannot_assign_admin_role():

    # Simular sesion de base de datos
    db = Mock()

    # Usuario autenticado sin rol ADMIN
    current_user = SimpleNamespace(
        id=2,
        active=True
    )

    # Simular repositorio
    with patch(
        "app.modules.users.presentation.router.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value

        # Rol que se intenta asignar
        repository.get_role_by_id.return_value = SimpleNamespace(
            id=2,
            name="ADMIN"
        )

        # Roles del usuario autenticado
        repository.get_user_roles.return_value = [
            SimpleNamespace(
                id=1,
                name="SUPERVISOR"
            )
        ]

        # Simular servicio
        with patch(
            "app.modules.users.presentation.router.UserRoleService"
        ) as service_class:

            service = service_class.return_value

            # Ejecutar endpoint
            with pytest.raises(HTTPException) as error:

                assign_role(
                    user_id=3,
                    role_id=2,
                    db=db,
                    current_user=current_user
                )

            # Verificar respuesta
            assert error.value.status_code == 403

            assert error.value.detail == (
                "Only administrators can assign ADMIN role"
            )

            # Verificar consulta de roles
            repository.get_user_roles.assert_called_once_with(2)

            # Verificar que NO se asigno el rol
            service.assign_role.assert_not_called()


def test_admin_can_assign_admin_role():

    # Simular sesion de base de datos
    db = Mock()

    # Usuario autenticado con rol ADMIN
    current_user = SimpleNamespace(
        id=1,
        active=True
    )

    with patch(
        "app.modules.users.presentation.router.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value

        # Rol que se desea asignar
        repository.get_role_by_id.return_value = SimpleNamespace(
            id=2,
            name="ADMIN"
        )

        # Roles del usuario autenticado
        repository.get_user_roles.return_value = [
            SimpleNamespace(
                id=2,
                name="ADMIN"
            )
        ]

        with patch(
            "app.modules.users.presentation.router.UserRoleService"
        ) as service_class:

            service = service_class.return_value

            # Ejecutar endpoint
            result = assign_role(
                user_id=3,
                role_id=2,
                db=db,
                current_user=current_user
            )

            # Verificar consulta del rol
            repository.get_role_by_id.assert_called_once_with(
                2
            )

            # Verificar roles del administrador
            repository.get_user_roles.assert_called_once_with(
                1
            )

            # Verificar asignacion
            service.assign_role.assert_called_once_with(
                user_id=3,
                role_id=2
            )

            # Verificar respuesta
            assert result == {
                "message": "Role assigned successfully"
            }

def test_non_admin_cannot_remove_admin_role():

    db = Mock()

    current_user = SimpleNamespace(
        id=2,
        active=True
    )

    with patch(
        "app.modules.users.presentation.router.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value

        repository.get_role_by_id.return_value = SimpleNamespace(
            id=2,
            name="ADMIN"
        )

        repository.get_user_roles.return_value = [
            SimpleNamespace(
                id=1,
                name="SUPERVISOR"
            )
        ]

        with patch(
            "app.modules.users.presentation.router.UserRoleService"
        ) as service_class:

            service = service_class.return_value

            with pytest.raises(HTTPException) as error:

                remove_role(
                    user_id=3,
                    role_id=2,
                    db=db,
                    current_user=current_user
                )

            assert error.value.status_code == 403

            assert error.value.detail == (
                "Only administrators can remove ADMIN role"
            )

            repository.get_user_roles.assert_called_once_with(2)

            service.remove_role.assert_not_called()

def test_admin_can_remove_admin_role():

    # Simular sesión
    db = Mock()

    # Administrador autenticado
    current_user = SimpleNamespace(
        id=1,
        active=True
    )

    with patch(
        "app.modules.users.presentation.router.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value

        # Rol que se desea retirar
        repository.get_role_by_id.return_value = SimpleNamespace(
            id=2,
            name="ADMIN"
        )

        # Roles del usuario autenticado
        repository.get_user_roles.return_value = [
            SimpleNamespace(
                id=2,
                name="ADMIN"
            )
        ]

        with patch(
            "app.modules.users.presentation.router.UserRoleService"
        ) as service_class:

            service = service_class.return_value

            # Ejecutar endpoint
            result = remove_role(
                user_id=3,
                role_id=2,
                db=db,
                current_user=current_user
            )

            # Verificar consultas
            repository.get_role_by_id.assert_called_once_with(2)

            repository.get_user_roles.assert_called_once_with(1)

            # Verificar que se solicitó la eliminación
            service.remove_role.assert_called_once_with(
                user_id=3,
                role_id=2
            )

            # Verificar respuesta
            assert result == {
                "message": "Role removed successfully"
            }