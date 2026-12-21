
import pytest

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.checks import run_checks
from django.db import connection
from django.urls import reverse

from ortools.sat.python import cp_model


User = get_user_model()


def test_django_system_checks():
    assert run_checks() == []


def test_custom_user_model():
    assert settings.AUTH_USER_MODEL == "accounts.User"


def test_application_timezone():
    assert settings.TIME_ZONE == "Asia/Kabul"


def test_postgresql_engine():
    assert connection.vendor == "postgresql"


@pytest.mark.django_db
def test_create_user():
    user = User.objects.create_user(
        username="test_teacher",
        password="TestPassword123!",
    )

    assert user.pk is not None
    assert user.username == "test_teacher"
    assert user.check_password("TestPassword123!")


@pytest.mark.django_db
def test_default_user_role():
    user = User.objects.create_user(
        username="teacher",
        password="TestPassword123!",
    )

    assert user.role == User.Role.TEACHER


@pytest.mark.django_db
def test_create_director():
    user = User.objects.create_user(
        username="director",
        password="TestPassword123!",
        role=User.Role.DIRECTOR,
    )

    assert user.role == User.Role.DIRECTOR


@pytest.mark.django_db
def test_create_superuser():
    user = User.objects.create_superuser(
        username="administrator",
        password="TestPassword123!",
        role=User.Role.ADMIN,
    )

    assert user.is_superuser is True
    assert user.is_staff is True
    assert user.role == User.Role.ADMIN


@pytest.mark.django_db
def test_user_full_name():
    user = User.objects.create_user(
        username="ahmad",
        first_name="Ahmad",
        last_name="Mohammadi",
        password="TestPassword123!",
    )

    assert str(user) == "Ahmad Mohammadi"


@pytest.mark.django_db
def test_admin_login_page(client):
    response = client.get(reverse("admin:login"))

    assert response.status_code == 200


def test_ortools_engine():
    model = cp_model.CpModel()

    x = model.new_int_var(0, 10, "x")
    y = model.new_int_var(0, 10, "y")

    model.add(x + y == 10)
    model.maximize(x)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.OPTIMAL
    assert solver.value(x) == 10
    assert solver.value(y) == 0


def test_teacher_workload_optimization():
    model = cp_model.CpModel()

    specialist_hours = 30

    additional_hours = model.new_int_var(
        0, 12, "additional_hours"
    )

    model.add(
        specialist_hours + additional_hours >= 36
    )

    model.minimize(additional_hours)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.OPTIMAL
    assert solver.value(additional_hours) == 6

    assert (
        specialist_hours
        + solver.value(additional_hours)
        == 36
    )
