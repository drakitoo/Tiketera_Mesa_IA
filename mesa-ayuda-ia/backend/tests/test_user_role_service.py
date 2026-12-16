from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from app.modules.users.application.user_role_service import (
    UserRoleService,
)


def test_cannot_remove_last_active_admin():

    # Repositorio simulado
    repository = Mock()

    # Asignacion existente
    repository.get_user_role.return_value = SimpleNamespace(
        user_id=1,
        role_id=2
    )

    # Rol ADMIN bloqueado para actualizacion
    repository.get_role_for_update.return_value = SimpleNamespace(
        id=2,
        name="ADMIN"
    )

    # Usuario administrador activo
    repository.get_by_id.return_value = SimpleNamespace(
        id=1,
        active=True
    )

    # Solo existe un administrador activo
    repository.count_active_users_with_role.return_value = 1

    # Crear servicio
    service = UserRoleService(repository)

    # La operacion debe ser rechazada
    with pytest.raises(
        ValueError,
        match="Cannot remove the last active administrator"
    ):
        service.remove_role(
            user_id=1,
            role_id=2
        )

    # Verificar que se solicito el bloqueo del rol
    repository.get_role_for_update.assert_called_once_with(
        2
    )

    # Verificar que se busco la asignacion
    repository.get_user_role.assert_called_once_with(
        1,
        2
    )

    # Verificar que se consultaron los administradores activos
    repository.count_active_users_with_role.assert_called_once_with(
        2
    )

    # Verificar que NO se ejecuto la eliminacion
    repository.remove_role.assert_not_called()


def test_can_remove_admin_when_multiple_active():

    # Repositorio simulado
    repository = Mock()

    # Asignacion existente
    user_role = SimpleNamespace(
        user_id=2,
        role_id=2
    )

    repository.get_user_role.return_value = user_role

    # Rol ADMIN bloqueado para actualizacion
    repository.get_role_for_update.return_value = SimpleNamespace(
        id=2,
        name="ADMIN"
    )

    # Usuario administrador activo
    repository.get_by_id.return_value = SimpleNamespace(
        id=2,
        active=True
    )

    # Existen dos administradores activos
    repository.count_active_users_with_role.return_value = 2

    # Crear servicio
    service = UserRoleService(repository)

    # Ejecutar eliminacion
    service.remove_role(
        user_id=2,
        role_id=2
    )

    # Verificar que se solicito el bloqueo del rol
    repository.get_role_for_update.assert_called_once_with(
        2
    )

    # Verificar que se busco la asignacion
    repository.get_user_role.assert_called_once_with(
        2,
        2
    )

    # Verificar que se consultaron los administradores activos
    repository.count_active_users_with_role.assert_called_once_with(
        2
    )

    # Verificar que se permitio eliminar la asignacion
    repository.remove_role.assert_called_once_with(
        user_role
    )

def test_assign_role_user_not_found():

    repository = Mock()

    repository.get_by_id.return_value = None

    service = UserRoleService(repository)

    with pytest.raises(
        ValueError,
        match="User not found"
    ):
        service.assign_role(
            user_id=999,
            role_id=2
        )

    repository.get_by_id.assert_called_once_with(999)

    repository.get_role_for_update.assert_not_called()

    repository.assign_role.assert_not_called()

def test_assign_role_role_not_found():

    repository = Mock()

    repository.get_by_id.return_value = SimpleNamespace(
        id=2,
        active=True
    )

    repository.get_role_for_update.return_value = None

    service = UserRoleService(repository)

    with pytest.raises(
        ValueError,
        match="Role not found"
    ):
        service.assign_role(
            user_id=2,
            role_id=999
        )

    repository.get_role_for_update.assert_called_once_with(999)

    repository.assign_role.assert_not_called()

def test_assign_role_already_assigned():

    repository = Mock()

    repository.get_by_id.return_value = SimpleNamespace(
        id=2,
        active=True
    )

    repository.get_role_for_update.return_value = SimpleNamespace(
        id=1,
        name="SUPERVISOR"
    )

    repository.has_role.return_value = True

    service = UserRoleService(repository)

    with pytest.raises(
        ValueError,
        match="Role already assigned"
    ):
        service.assign_role(
            user_id=2,
            role_id=1
        )

    repository.get_role_for_update.assert_called_once_with(1)

    repository.has_role.assert_called_once_with(2, 1)

    repository.assign_role.assert_not_called()
def test_assign_role_successfully():

    repository = Mock()

    repository.get_by_id.return_value = SimpleNamespace(
        id=2,
        active=True
    )

    repository.get_role_for_update.return_value = SimpleNamespace(
        id=1,
        name="SUPERVISOR"
    )

    repository.has_role.return_value = False

    service = UserRoleService(repository)

    service.assign_role(
        user_id=2,
        role_id=1
    )

    repository.get_role_for_update.assert_called_once_with(1)

    repository.has_role.assert_called_once_with(2, 1)

    repository.assign_role.assert_called_once()

    assigned_role = repository.assign_role.call_args.args[0]

    assert assigned_role.user_id == 2
    assert assigned_role.role_id == 1

