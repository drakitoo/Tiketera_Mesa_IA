from app.core.security import hash_password

from app.modules.users.infrastructure.models import User
from app.modules.users.infrastructure.repository import (
    UserRepository,
)


class UserService:

    def __init__(
        self,
        repository: UserRepository
    ):
        self.repository = repository

    def create_user(
        self,
        first_name: str,
        last_name: str,
        email: str,
        password: str
    ) -> User:

        if self.repository.email_exists(
            email
        ):
            raise ValueError(
                "Email already exists"
            )

        user = User(
            first_name=first_name,
            last_name=last_name,
            email=email,
            password_hash=hash_password(
                password
            ),
            active=True
        )

        return self.repository.create_user(
            user
        )

    def get_all_users(
         self
    ) -> list:

         return self.repository.get_all()

    def get_user_by_id(
        self,
        user_id: int
    ) -> User | None:

        return self.repository.get_by_id(
            user_id
        )

    def update_user(
        self,
        user_id: int,
        first_name: str,
        last_name: str
    ) -> User:

        user = self.repository.get_by_id(
            user_id
        )

        if not user:
            raise ValueError(
                "User not found"
            )

        user.first_name = first_name
        user.last_name = last_name

        return self.repository.update_user(
            user
        )

    def activate_user(
        self,
        user_id: int
    ) -> User:

        user = self.repository.get_by_id(
            user_id
        )

        if not user:
            raise ValueError(
                "User not found"
            )

        user.active = True

        return self.repository.save(
            user
        )

    def deactivate_user(
        self,
        user_id: int
    ) -> User:

        # Buscar usuario
        user = self.repository.get_by_id(
            user_id
        )

        if not user:
            raise ValueError(
                "User not found"
            )

        # Proteger administrador principal
        if user.email == "admin@helpdesk.com":
            raise ValueError(
                "Primary administrator cannot be deactivated"
            )

        # Obtener roles del usuario
        roles = self.repository.get_user_roles(
            user_id
        )

        # Identificar rol ADMIN
        admin_role = next(
            (
                role
                for role in roles
                if role.name == "ADMIN"
            ),
            None
        )

        if admin_role and user.active:

            # Bloquear rol ADMIN
            locked_role = self.repository.get_role_for_update(
                admin_role.id
            )

            if not locked_role:
                raise ValueError(
                    "Role not found"
                )

            # Contar administradores activos
            active_admins = (
                self.repository.count_active_users_with_role(
                    admin_role.id
                )
            )

            if active_admins <= 1:
                raise ValueError(
                    "Cannot deactivate the last active administrator"
                )

        # Desactivar usuario
        user.active = False

        # Guardar cambios
        return self.repository.save(
            user
        )