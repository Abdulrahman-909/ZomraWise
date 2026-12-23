
import pytest

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.checks import run_checks
from django.db import connection
from django.urls import reverse

from ortools.sat.python import cp_model


User = get_user_model()


# ============================================================
# DJANGO FOUNDATION TESTS
# ============================================================

def test_django_system_checks():
    assert run_checks() == []


def test_custom_user_model():
    assert settings.AUTH_USER_MODEL == "accounts.User"


def test_application_timezone():
    assert settings.TIME_ZONE == "Asia/Kabul"


def test_postgresql_engine():
    assert connection.vendor == "postgresql"


# ============================================================
# USER MODEL TESTS
# ============================================================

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


# ============================================================
# OR-TOOLS FOUNDATION
# ============================================================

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


# ============================================================
# PRIVATE SCHOOL WORKLOAD OPTIMIZATION
# ============================================================

def test_private_teacher_maximum_workload():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 50, "workload"
    )

    model.add(workload <= 36)
    model.maximize(workload)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.OPTIMAL
    assert solver.value(workload) == 36


def test_private_teacher_can_work_less_than_36():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 36, "workload"
    )

    model.add(workload == 20)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status in (
        cp_model.OPTIMAL,
        cp_model.FEASIBLE,
    )

    assert solver.value(workload) == 20


def test_private_teacher_cannot_exceed_36():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 50, "workload"
    )

    model.add(workload <= 36)
    model.add(workload == 37)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.INFEASIBLE


# ============================================================
# PUBLIC SCHOOL WORKLOAD OPTIMIZATION
# ============================================================

def test_public_teacher_minimum_workload():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 50, "workload"
    )

    model.add(workload >= 24)
    model.add(workload <= 30)

    model.minimize(workload)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.OPTIMAL
    assert solver.value(workload) == 24


def test_public_teacher_maximum_workload():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 50, "workload"
    )

    model.add(workload >= 24)
    model.add(workload <= 30)

    model.maximize(workload)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.OPTIMAL
    assert solver.value(workload) == 30


def test_public_teacher_cannot_work_below_24():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 50, "workload"
    )

    model.add(workload >= 24)
    model.add(workload <= 30)
    model.add(workload == 23)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.INFEASIBLE


def test_public_teacher_cannot_exceed_30():
    model = cp_model.CpModel()

    workload = model.new_int_var(
        0, 50, "workload"
    )

    model.add(workload >= 24)
    model.add(workload <= 30)
    model.add(workload == 31)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.INFEASIBLE


# ============================================================
# COMPLETE SUBJECT ALLOCATION
# ============================================================

def test_complete_subject_assignment_with_workload_limit():
    model = cp_model.CpModel()

    subject_hours = [6, 4, 3, 2]

    assignments = [
        model.new_bool_var(f"subject_{index}")
        for index in range(len(subject_hours))
    ]

    existing_workload = 30

    additional_workload = sum(
        hours * assignment
        for hours, assignment in zip(
            subject_hours, assignments
        )
    )

    total_workload = (
        existing_workload + additional_workload
    )

    model.add(total_workload <= 36)
    model.maximize(total_workload)

    solver = cp_model.CpSolver()
    status = solver.solve(model)

    assert status == cp_model.OPTIMAL
    assert solver.value(total_workload) == 36
    assert solver.value(additional_workload) == 6
