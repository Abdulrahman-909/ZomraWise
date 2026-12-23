
import json

import pytest

from django.contrib.auth import get_user_model
from django.test import Client
from django.urls import reverse


User = get_user_model()

pytestmark = pytest.mark.django_db


# ============================================================
# FIXTURES
# ============================================================

@pytest.fixture
def auth_client():
    return Client(enforce_csrf_checks=True)


@pytest.fixture
def user():
    return User.objects.create_user(
        username="test_admin",
        password="TestPassword123!",
        role=User.Role.ADMIN,
    )


def get_csrf_token(client):
    response = client.get(reverse("accounts:csrf"))
    assert response.status_code == 200
    return response.json()["csrf_token"]


def login_user(client, username, password):
    token = get_csrf_token(client)

    return client.post(
        reverse("accounts:login"),
        data=json.dumps({
            "username": username,
            "password": password,
        }),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=token,
    )


# ============================================================
# CSRF TESTS
# ============================================================

def test_csrf_endpoint(auth_client):
    response = auth_client.get(
        reverse("accounts:csrf")
    )

    assert response.status_code == 200
    assert response.json()["csrf_token"]
    assert "csrftoken" in auth_client.cookies


def test_login_without_csrf_rejected(auth_client, user):
    response = auth_client.post(
        reverse("accounts:login"),
        data=json.dumps({
            "username": user.username,
            "password": "TestPassword123!",
        }),
        content_type="application/json",
    )

    assert response.status_code == 403


# ============================================================
# LOGIN TESTS
# ============================================================

def test_successful_login(auth_client, user):
    response = login_user(
        auth_client,
        user.username,
        "TestPassword123!",
    )

    assert response.status_code == 200
    assert response.json()["user"]["username"] == user.username
    assert response.json()["user"]["role"] == "admin"
    assert "sessionid" in auth_client.cookies


def test_invalid_password(auth_client, user):
    response = login_user(
        auth_client,
        user.username,
        "WrongPassword",
    )

    assert response.status_code == 401


def test_unknown_username(auth_client):
    response = login_user(
        auth_client,
        "unknown_user",
        "TestPassword123!",
    )

    assert response.status_code == 401


def test_inactive_user_cannot_login(auth_client, user):
    user.is_active = False
    user.save()

    response = login_user(
        auth_client,
        user.username,
        "TestPassword123!",
    )

    assert response.status_code == 401


def test_empty_credentials(auth_client):
    response = login_user(auth_client, "", "")

    assert response.status_code == 400


def test_invalid_json(auth_client):
    token = get_csrf_token(auth_client)

    response = auth_client.post(
        reverse("accounts:login"),
        data="invalid-json",
        content_type="application/json",
        HTTP_X_CSRFTOKEN=token,
    )

    assert response.status_code == 400


def test_login_get_not_allowed(auth_client):
    response = auth_client.get(
        reverse("accounts:login")
    )

    assert response.status_code == 405


# ============================================================
# CURRENT USER TESTS
# ============================================================

def test_anonymous_current_user(auth_client):
    response = auth_client.get(
        reverse("accounts:me")
    )

    assert response.status_code == 401


def test_authenticated_current_user(auth_client, user):
    login_user(
        auth_client,
        user.username,
        "TestPassword123!",
    )

    response = auth_client.get(
        reverse("accounts:me")
    )

    assert response.status_code == 200
    assert response.json()["user"]["id"] == user.pk


def test_user_response_does_not_expose_password(
    auth_client, user
):
    response = login_user(
        auth_client,
        user.username,
        "TestPassword123!",
    )

    assert response.status_code == 200
    assert "password" not in response.json()["user"]


# ============================================================
# LOGOUT TESTS
# ============================================================

def test_successful_logout(auth_client, user):
    login_response = login_user(
        auth_client,
        user.username,
        "TestPassword123!",
    )

    token = login_response.json()["csrf_token"]

    response = auth_client.post(
        reverse("accounts:logout"),
        HTTP_X_CSRFTOKEN=token,
    )

    assert response.status_code == 200

    response = auth_client.get(
        reverse("accounts:me")
    )

    assert response.status_code == 401


def test_logout_without_csrf_rejected(
    auth_client, user
):
    login_user(
        auth_client,
        user.username,
        "TestPassword123!",
    )

    response = auth_client.post(
        reverse("accounts:logout")
    )

    assert response.status_code == 403


def test_logout_get_not_allowed(auth_client):
    response = auth_client.get(
        reverse("accounts:logout")
    )

    assert response.status_code == 405
