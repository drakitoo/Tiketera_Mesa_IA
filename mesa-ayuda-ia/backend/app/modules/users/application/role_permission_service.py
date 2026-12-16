from app.modules.users.infrastructure.models import (
    RolePermission,
)

from app.modules.users.infrastructure.repository import (
    UserRepository,
)


class RolePermissionService:

    def __init__(
        self,
        repository: UserRepository
    ):
        self.repository = repository

    def assign_permission(
        self,
        role_id: int,
        permission_id: int
    ) -> RolePermission:

        # Verificar que el rol existe
        role = self.repository.get_role_by_id(
            role_id
        )

        if not role:
            raise ValueError(
                "Role not found"
            )

        # Verificar que el permiso existe
        permission = self.repository.get_permission_by_id(
            permission_id
        )

        if not permission:
            raise ValueError(
                "Permission not found"
            )

        # Evitar asignaciones duplicadas
        existing_assignment = (
            self.repository.get_role_permission(
                role_id,
                permission_id
            )
        )

        if existing_assignment:
            raise ValueError(
                "Permission already assigned to role"
            )

        # Crear la relación
        role_permission = RolePermission(
            role_id=role_id,
            permission_id=permission_id
        )

        return self.repository.assign_permission_to_role(
            role_permission
        )

    def remove_permission(
        self,
        role_id: int,
        permission_id: int
    ) -> None:

        # Buscar la asignación existente
        role_permission = (
            self.repository.get_role_permission(
                role_id,
                permission_id
            )
        )

        if not role_permission:
            raise ValueError(
                "Role permission assignment not found"
            )

        # Eliminar únicamente la relación
        self.repository.remove_permission_from_role(
            role_permission
        )