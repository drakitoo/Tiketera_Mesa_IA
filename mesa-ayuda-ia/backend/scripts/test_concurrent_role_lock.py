import threading
import time

from app.database.session import SessionLocal
from app.modules.users.infrastructure.repository import (
    UserRepository,
)


def first_session():

    db = SessionLocal()

    try:
        repository = UserRepository(db)

        print("[SESSION 1] Solicitando bloqueo ADMIN")

        repository.get_role_for_update(2)

        print("[SESSION 1] Bloqueo adquirido")

        time.sleep(5)

        print("[SESSION 1] Liberando bloqueo")

    finally:
        db.rollback()
        db.close()


def second_session():

    time.sleep(1)

    db = SessionLocal()

    try:
        repository = UserRepository(db)

        print("[SESSION 2] Intentando adquirir bloqueo")

        start = time.time()

        repository.get_role_for_update(2)

        elapsed = time.time() - start

        print("[SESSION 2] Bloqueo adquirido")

        print(
            f"[SESSION 2] Tiempo de espera: {elapsed:.2f} segundos"
        )

    finally:
        db.rollback()
        db.close()


def main():

    thread1 = threading.Thread(
        target=first_session
    )

    thread2 = threading.Thread(
        target=second_session
    )

    thread1.start()
    thread2.start()

    thread1.join()
    thread2.join()

    print("Prueba finalizada")


if __name__ == "__main__":
    main()