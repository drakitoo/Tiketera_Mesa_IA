from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from app.modules.users.application.user_role_service import (
    UserRoleService,
)


def test_cannot_remove_last_active_admin():

    # Repositorio simulado
    repository = Mock()

    # Asignación existente
    repository.get_user_role.return_value = SimpleNamespace(
        user_id=1,
        role_id=2
    )

    # Rol ADMIN
    repository.get_role_by_id.return_value = SimpleNamespace(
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

    service = UserRoleService(repository)

    # La operación debe ser rechazada
    with pytest.raises(
        ValueError,
        match="Cannot remove the last active administrator"
    ):
        service.remove_role(
            user_id=1,
            role_id=2
        )

    # Verificar que se consultó el número de administradores
    repository.count_active_users_with_role.assert_called_once_with(
        2
    )

    # Verificar que NO se ejecutó la eliminación
    repository.remove_role.assert_not_called()