from sqlalchemy.orm import Session

from app.modules.users.infrastructure.models import User

from app.modules.users.infrastructure.models import Role
from app.modules.users.infrastructure.models import Permission
from app.modules.users.infrastructure.models import (
    UserRole,
    RolePermission,
)


class UserRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_by_email(
        self,
        email: str
    ) -> User | None:

        return (
            self.db.query(User)
            .filter(User.email == email)
            .first()
        )

    def get_by_id(
        self,
        user_id: int
    ) -> User | None:

        return (
            self.db.query(User)
            .filter(User.id == user_id)
            .first()
        )

    def create_user(
        self,
        user: User
    ) -> User:

        self.db.add(user)

        self.db.commit()

        self.db.refresh(user)

        return user
    def email_exists(
        self,
        email: str
    ) -> bool:

        return (
            self.db.query(User)
            .filter(User.email == email)
            .first()
            is not None
        )

    
    def get_all(
        self
    ) -> list[User]:

        return (
            self.db.query(User)
            .all()
        )

    def update_user(
        self,
        user: User
    ) -> User:

        self.db.commit()

        self.db.refresh(user)

        return user

    def create_role(
        self,
        role: Role
    ) -> Role:

        self.db.add(role)

        self.db.commit()

        self.db.refresh(role)

        return role

    def get_all_roles(
        self
    ) -> list[Role]:

        return (
            self.db.query(Role)
            .all()
        )

    def role_exists(
        self,
        name: str
    ) -> bool:

        return (
            self.db.query(Role)
            .filter(Role.name == name)
            .first()
            is not None
        )

    def create_permission(
        self,
        permission: Permission
    ) -> Permission:

        self.db.add(permission)

        self.db.commit()

        self.db.refresh(permission)

        return permission

    def permission_exists(
        self,
        code: str
    ) -> bool:

        return (
            self.db.query(Permission)
            .filter(Permission.code == code)
            .first()
            is not None
        )

    def get_all_permissions(
        
        self
    ) -> list[Permission]:

        return (
            self.db.query(Permission)
            .all()
        )


    def assign_role(
        self,
        user_role: UserRole
    ) -> UserRole:

        self.db.add(user_role)

        self.db.commit()

        self.db.refresh(user_role)

        return user_role

    def has_role(
        self,
        user_id: int,
        role_id: int
    ) -> bool:

        return (
            self.db.query(UserRole)
            .filter(
                UserRole.user_id == user_id,
                UserRole.role_id == role_id
            )
            .first()
            is not None
        )

    def get_role_by_id(
        self,
        role_id: int
    ):

        return (
            self.db.query(Role)
            .filter(Role.id == role_id)
            .first()
        )

    def get_user_role(
        self,
        user_id: int,
        role_id: int
    ) -> UserRole | None:

        return (
            self.db.query(UserRole)
            .filter(
                UserRole.user_id == user_id,
                UserRole.role_id == role_id
            )
            .first()
        )

    def remove_role(
        self,
        user_role: UserRole
    ) -> None:

        self.db.delete(user_role)

        self.db.commit()

    def get_permission_by_id(
        self,
        permission_id: int
    ) -> Permission | None:

        return (
            self.db.query(Permission)
            .filter(Permission.id == permission_id)
            .first()
        )

    def get_role_permission(
        self,
        role_id: int,
        permission_id: int
    ) -> RolePermission | None:

        return (
            self.db.query(RolePermission)
            .filter(
                RolePermission.role_id == role_id,
                RolePermission.permission_id == permission_id
            )
            .first()
        )

    def assign_permission_to_role(
        self,
        role_permission: RolePermission
    ) -> RolePermission:

        self.db.add(role_permission)

        self.db.commit()

        self.db.refresh(role_permission)

        return role_permission
    def remove_permission_from_role(
        self,
        role_permission: RolePermission
    ) -> None:

        self.db.delete(role_permission)

        self.db.commit()

    def get_user_permissions(
        self,
        user_id: int
    ) -> set[str]:

        permissions = (
            self.db.query(Permission.code)
            .join(
                RolePermission,
                RolePermission.permission_id == Permission.id
            )
            .join(
                UserRole,
                UserRole.role_id == RolePermission.role_id
            )
            .filter(
                UserRole.user_id == user_id
            )
            .distinct()
            .all()
        )

        return {
            permission.code
            for permission in permissions
        }

    def count_active_users_with_role(
        self,
        role_id: int
    ) -> int:

        return (
            self.db.query(User.id)
            .join(
                UserRole,
                UserRole.user_id == User.id
            )
            .filter(
                UserRole.role_id == role_id,
                User.active.is_(True)
            )
            .count()
        )

    def get_role_for_update(
        self,
        role_id: int
    ) -> Role | None:

        return (
            self.db.query(Role)
            .filter(
                Role.id == role_id
            )
            .with_for_update()
            .first()
        )

    def get_user_roles(
        self,
        user_id: int
    ) -> list[Role]:

        return (
            self.db.query(Role)
            .join(
                UserRole,
                UserRole.role_id == Role.id
            )
            .filter(
                UserRole.user_id == user_id
            )
            .all()
        )

    def save(
        self,
        user: User
    ) -> User:

        self.db.commit()

        self.db.refresh(user)

        return user