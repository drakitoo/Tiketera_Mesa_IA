from typing import Callable

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.dependencies import get_db

from app.modules.auth.application.dependencies import (
    get_current_user,
)

from app.modules.users.infrastructure.models import User

from app.modules.users.infrastructure.repository import (
    UserRepository,
)


def require_permission(permission_code: str) -> Callable:
    """
    Crea una dependencia para verificar permisos RBAC.
    """

    def permission_checker(
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> User:

        # Verificar que el usuario esté activo
        if not current_user.active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is disabled",
            )

        # Consultar permisos efectivos
        repository = UserRepository(db)

        user_permissions = repository.get_user_permissions(
            current_user.id
        )

        # Verificar permiso requerido
        if permission_code not in user_permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )

        return current_user

    return permission_checker