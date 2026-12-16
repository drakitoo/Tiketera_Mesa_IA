from types import SimpleNamespace
from unittest.mock import Mock, patch

import pytest

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.modules.auth.application.dependencies import (
    get_current_user,
)


def create_credentials():
    return HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials="test-token"
    )


def test_disabled_user_is_rejected():

    credentials = create_credentials()
    db = Mock()

    disabled_user = SimpleNamespace(
        id=2,
        active=False
    )

    with patch(
        "app.modules.auth.application.dependencies.decode_access_token",
        return_value={"sub": "2"}
    ), patch(
        "app.modules.auth.application.dependencies.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value
        repository.get_by_id.return_value = disabled_user

        with pytest.raises(HTTPException) as error:
            get_current_user(
                credentials=credentials,
                db=db
            )

        assert error.value.status_code == 401
        assert error.value.detail == "User account is disabled"

        repository.get_by_id.assert_called_once_with(2)


def test_active_user_is_accepted():

    credentials = create_credentials()
    db = Mock()

    active_user = SimpleNamespace(
        id=1,
        active=True
    )

    with patch(
        "app.modules.auth.application.dependencies.decode_access_token",
        return_value={"sub": "1"}
    ), patch(
        "app.modules.auth.application.dependencies.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value
        repository.get_by_id.return_value = active_user

        result = get_current_user(
            credentials=credentials,
            db=db
        )

        assert result is active_user

        repository.get_by_id.assert_called_once_with(1)


def test_invalid_user_identifier_is_rejected():

    credentials = create_credentials()
    db = Mock()

    with patch(
        "app.modules.auth.application.dependencies.decode_access_token",
        return_value={"sub": "invalid"}
    ), patch(
        "app.modules.auth.application.dependencies.UserRepository"
    ) as repository_class:

        with pytest.raises(HTTPException) as error:
            get_current_user(
                credentials=credentials,
                db=db
            )

        assert error.value.status_code == 401
        assert error.value.detail == "Invalid user identifier"

        repository_class.assert_not_called()


def test_nonexistent_user_is_rejected():

    credentials = create_credentials()
    db = Mock()

    with patch(
        "app.modules.auth.application.dependencies.decode_access_token",
        return_value={"sub": "999"}
    ), patch(
        "app.modules.auth.application.dependencies.UserRepository"
    ) as repository_class:

        repository = repository_class.return_value
        repository.get_by_id.return_value = None

        with pytest.raises(HTTPException) as error:
            get_current_user(
                credentials=credentials,
                db=db
            )

        assert error.value.status_code == 401
        assert error.value.detail == "User not found"
