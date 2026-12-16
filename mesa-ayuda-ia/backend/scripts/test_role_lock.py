from app.database.session import SessionLocal
from app.modules.users.infrastructure.repository import (
    UserRepository,
)


def test_role_lock():

    db = SessionLocal()

    try:
        repository = UserRepository(db)

        print("Iniciando prueba de bloqueo...")

        role = repository.get_role_for_update(2)

        if role is None:
            print("ERROR: No se encontro el rol")
            return

        print(f"Rol encontrado: {role.name}")
        print(f"ID: {role.id}")

        print("Bloqueo solicitado correctamente")

    finally:
        db.rollback()
        db.close()

        print("Transaccion finalizada")
        print("No se modificaron registros")


if __name__ == "__main__":
    test_role_lock()