from app.modules.users.infrastructure.models import (
    UserRole,
)
from app.modules.users.infrastructure.repository import (
    UserRepository,
)


class UserRoleService:

    def __init__(
        self,
        repository: UserRepository
    ):
        self.repository = repository

    def assign_role(
        self,
        user_id: int,
        role_id: int
    ) -> UserRole:

        user = self.repository.get_by_id(
            user_id
        )

        if not user:
            raise ValueError(
                "User not found"
            )

        role = self.repository.get_role_by_id(
            role_id
        )

        if not role:
            raise ValueError(
                "Role not found"
            )

        if self.repository.has_role(
            user_id,
            role_id
        ):
            raise ValueError(
                "Role already assigned"
            )

        user_role = UserRole(
            user_id=user_id,
            role_id=role_id
        )

        return self.repository.assign_role(
            user_role
        )

    def remove_role(
        self,
        user_id: int,
        role_id: int
    ) -> None:

        # Buscar la asignación existente
        user_role = self.repository.get_user_role(
            user_id,
            role_id
        )

        if not user_role:
            raise ValueError(
                "Role assignment not found"
            )

        # Consultar el rol
        role = self.repository.get_role_by_id(
            role_id
        )

        if not role:
            raise ValueError(
                "Role not found"
            )

        # Proteger la última asignación ADMIN
        if role.name == "ADMIN":

            user = self.repository.get_by_id(
                user_id
            )

            if user and user.active:

                active_admins = (
                    self.repository.count_active_users_with_role(
                        role_id
                    )
                )

                if active_admins <= 1:
                    raise ValueError(
                        "Cannot remove the last active administrator"
                    )

        # Eliminar la asignación
        self.repository.remove_role(
            user_role
        )