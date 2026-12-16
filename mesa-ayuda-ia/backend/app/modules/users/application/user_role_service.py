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

        # Verificar que el usuario existe
        user = self.repository.get_by_id(
            user_id
        )

        if not user:
            raise ValueError(
                "User not found"
            )

        # Bloquear el rol antes de modificar asignaciones
        role = self.repository.get_role_for_update(
            role_id
        )

        if not role:
            raise ValueError(
                "Role not found"
            )

        # Evitar asignaciones duplicadas
        if self.repository.has_role(
            user_id,
            role_id
        ):
            raise ValueError(
                "Role already assigned"
            )

        # Crear la relacion usuario-rol
        user_role = UserRole(
            user_id=user_id,
            role_id=role_id
        )

        # Guardar la asignacion
        return self.repository.assign_role(
            user_role
        )

    def remove_role(
        self,
        user_id: int,
        role_id: int
    ) -> None:

        # Bloquear el rol durante la transaccion
        role = self.repository.get_role_for_update(
            role_id
        )

        if not role:
            raise ValueError(
                "Role not found"
            )

        # Buscar la asignacion existente
        user_role = self.repository.get_user_role(
            user_id,
            role_id
        )

        if not user_role:
            raise ValueError(
                "Role assignment not found"
            )

        # Proteger la ultima asignacion ADMIN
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

        # Eliminar la asignacion
        self.repository.remove_role(
            user_role
        )