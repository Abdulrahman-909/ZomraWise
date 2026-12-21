
from django.contrib.auth import (
    authenticate,
    login,
    logout,
)
from django.middleware.csrf import get_token
from django.views.decorators.csrf import (
    ensure_csrf_cookie,
    csrf_protect,
)

from django.http import JsonResponse
from django.views.decorators.http import (
    require_GET,
    require_POST,
)

import json


def serialize_user(user):
    return {
        "id": user.pk,
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "full_name": user.get_full_name(),
        "role": user.role,
        "is_superuser": user.is_superuser,
    }


@require_GET
@ensure_csrf_cookie
def csrf_view(request):
    return JsonResponse({
        "csrf_token": get_token(request),
    })


@require_POST
@csrf_protect
def login_view(request):
    try:
        data = json.loads(request.body)

        if not isinstance(data, dict):
            raise ValueError

    except (ValueError, UnicodeDecodeError):
        return JsonResponse(
            {"detail": "Invalid request data."},
            status=400,
        )

    username = data.get("username")
    password = data.get("password")

    if (
        not isinstance(username, str)
        or not isinstance(password, str)
        or not username.strip()
        or not password
    ):
        return JsonResponse(
            {
                "detail": (
                    "Username and password are required."
                )
            },
            status=400,
        )

    user = authenticate(
        request,
        username=username.strip(),
        password=password,
    )

    if user is None or not user.is_active:
        return JsonResponse(
            {"detail": "Invalid username or password."},
            status=401,
        )

    login(request, user)

    return JsonResponse({
        "user": serialize_user(user),
        "csrf_token": get_token(request),
    })


@require_POST
@csrf_protect
def logout_view(request):
    logout(request)

    return JsonResponse({
        "detail": "Successfully logged out.",
    })


@require_GET
def current_user_view(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"detail": "Authentication required."},
            status=401,
        )

    return JsonResponse({
        "user": serialize_user(request.user),
    })
