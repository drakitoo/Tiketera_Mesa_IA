from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from app.modules.users.application.user_service import UserService


def test_cannot_deactivate_primary_admin():

    repository = Mock()

    user = SimpleNamespace(
        id=1,
        email="admin@helpdesk.com",
        active=True
    )

    repository.get_by_id.return_value = user

    service = UserService(repository)

    with pytest.raises(
        ValueError,
        match="Primary administrator cannot be deactivated"
    ):
        service.deactivate_user(user_id=1)

    assert user.active is True

    repository.get_user_roles.assert_not_called()
    repository.save.assert_not_called()


def test_cannot_deactivate_last_active_admin():

    repository = Mock()

    user = SimpleNamespace(
        id=2,
        email="secondary.admin@example.com",
        active=True
    )

    repository.get_by_id.return_value = user

    repository.get_user_roles.return_value = [
        SimpleNamespace(
            id=2,
            name="ADMIN"
        )
    ]

    repository.get_role_for_update.return_value = SimpleNamespace(
        id=2,
        name="ADMIN"
    )

    repository.count_active_users_with_role.return_value = 1

    service = UserService(repository)

    with pytest.raises(
        ValueError,
        match="Cannot deactivate the last active administrator"
    ):
        service.deactivate_user(user_id=2)

    repository.get_role_for_update.assert_called_once_with(2)

    repository.count_active_users_with_role.assert_called_once_with(2)

    assert user.active is True

    repository.save.assert_not_called()


def test_can_deactivate_admin_when_multiple_active():

    repository = Mock()

    user = SimpleNamespace(
        id=2,
        email="secondary.admin@example.com",
        active=True
    )

    repository.get_by_id.return_value = user

    repository.get_user_roles.return_value = [
        SimpleNamespace(
            id=2,
            name="ADMIN"
        )
    ]

    repository.get_role_for_update.return_value = SimpleNamespace(
        id=2,
        name="ADMIN"
    )

    repository.count_active_users_with_role.return_value = 2

    repository.save.return_value = user

    service = UserService(repository)

    result = service.deactivate_user(user_id=2)

    repository.get_role_for_update.assert_called_once_with(2)

    repository.count_active_users_with_role.assert_called_once_with(2)

    repository.save.assert_called_once_with(user)

    assert result.active is False
    assert user.active is False


def test_can_deactivate_regular_user():

    repository = Mock()

    user = SimpleNamespace(
        id=3,
        email="regular.user@example.com",
        active=True
    )

    repository.get_by_id.return_value = user

    repository.get_user_roles.return_value = []

    repository.save.return_value = user

    service = UserService(repository)

    result = service.deactivate_user(user_id=3)

    repository.get_role_for_update.assert_not_called()

    repository.count_active_users_with_role.assert_not_called()

    repository.save.assert_called_once_with(user)

    assert result.active is False