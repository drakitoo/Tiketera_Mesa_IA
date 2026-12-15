import inspect

from collections import Counter

from fastapi.routing import APIRoute

from app.modules.users.presentation.router import router


def get_required_permission(route: APIRoute) -> list[str]:

    permissions = []

    for dependency in route.dependant.dependencies:

        checker = dependency.call

        if getattr(checker, "__name__", "") != "permission_checker":
            continue

        closure = inspect.getclosurevars(checker)

        permission_code = closure.nonlocals.get(
            "permission_code"
        )

        if permission_code:
            permissions.append(permission_code)

    return permissions


def audit_rbac():

    routes = [
        route
        for route in router.routes
        if isinstance(route, APIRoute)
    ]

    route_keys = []

    for route in routes:

        permissions = get_required_permission(route)

        for method in sorted(route.methods):

            route_keys.append(
                (method, route.path)
            )

            print(
                f"{method} {route.path}"
            )

            print(
                f"Required permissions: {permissions}"
            )

            print()

    duplicates = [
        key
        for key, count in Counter(route_keys).items()
        if count > 1
    ]

    print("Total endpoints:", len(route_keys))
    print("Duplicate routes:", duplicates)


if __name__ == "__main__":
    audit_rbac()