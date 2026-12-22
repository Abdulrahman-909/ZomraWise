
from datetime import date, time

import pytest

from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APIClient

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)


pytestmark = pytest.mark.django_db

User = get_user_model()


# ============================================================
# FIXTURES
# ============================================================

@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def admin_user():
    return User.objects.create_superuser(
        username="api_admin",
        password="TestPassword123!",
        role=User.Role.ADMIN,
    )


@pytest.fixture
def teacher_user():
    return User.objects.create_user(
        username="api_teacher",
        password="TestPassword123!",
        role=User.Role.TEACHER,
    )


@pytest.fixture
def admin_client(api_client, admin_user):
    api_client.force_authenticate(user=admin_user)
    return api_client


@pytest.fixture
def school():
    return School.objects.create(
        name="Sample High School",
        code="SCH-001",
        province="Kabul",
        school_type=School.SchoolType.PRIVATE,
    )


@pytest.fixture
def public_school():
    return School.objects.create(
        name="Sample Public High School",
        code="PUB-001",
        province="Kabul",
        school_type=School.SchoolType.PUBLIC,
    )


@pytest.fixture
def academic_year(school):
    return AcademicYear.objects.create(
        school=school,
        name="1405",
        start_date=date(2026, 3, 21),
        end_date=date(2027, 3, 20),
        is_active=True,
    )


@pytest.fixture
def public_academic_year(public_school):
    return AcademicYear.objects.create(
        school=public_school,
        name="1405",
        start_date=date(2026, 3, 21),
        end_date=date(2027, 3, 20),
        is_active=True,
    )


@pytest.fixture
def shift(academic_year):
    return Shift.objects.create(
        academic_year=academic_year,
        name="Morning Shift",
        code="MORNING",
        start_time=time(7, 0),
        end_time=time(12, 30),
    )


@pytest.fixture
def schedule_data():
    return {
        "working_days": [0, 1, 2, 3, 4, 5],
        "periods_per_day": 7,
        "period_duration": 45,
        "break_after": 3,
        "break_duration": 15,
    }


# ============================================================
# SECURITY TESTS
# ============================================================

def test_anonymous_access_denied(api_client):
    response = api_client.get(
        reverse("schools:school-list")
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_teacher_access_denied(api_client, teacher_user):
    api_client.force_authenticate(user=teacher_user)

    response = api_client.get(
        reverse("schools:school-list")
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_teacher_cannot_create_school(
    api_client, teacher_user
):
    api_client.force_authenticate(user=teacher_user)

    response = api_client.post(
        reverse("schools:school-list"),
        {
            "name": "Unauthorized School",
            "code": "UNAUTHORIZED",
            "province": "Kabul",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN
    assert School.objects.count() == 0


def test_admin_access_allowed(admin_client):
    response = admin_client.get(
        reverse("schools:school-list")
    )

    assert response.status_code == status.HTTP_200_OK


def test_inactive_admin_access_denied(
    api_client, admin_user
):
    admin_user.is_active = False
    admin_user.save()

    api_client.force_authenticate(user=admin_user)

    response = api_client.get(
        reverse("schools:school-list")
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN


# ============================================================
# SCHOOL API TESTS
# ============================================================

def test_list_schools(admin_client, school):
    response = admin_client.get(
        reverse("schools:school-list")
    )

    assert response.status_code == status.HTTP_200_OK
    assert response.data["count"] == 1
    assert response.data["results"][0]["code"] == school.code


def test_create_school(admin_client):
    response = admin_client.post(
        reverse("schools:school-list"),
        {
            "name": "New High School",
            "code": "SCH-002",
            "province": "Balkh",
            "school_type": "private",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert School.objects.filter(code="SCH-002").exists()


def test_duplicate_school_code(admin_client, school):
    response = admin_client.post(
        reverse("schools:school-list"),
        {
            "name": "Duplicate School",
            "code": school.code,
            "province": "Kabul",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_retrieve_school(admin_client, school):
    response = admin_client.get(
        reverse("schools:school-detail", args=[school.pk])
    )

    assert response.status_code == status.HTTP_200_OK
    assert response.data["name"] == school.name


def test_update_school(admin_client, school):
    response = admin_client.patch(
        reverse("schools:school-detail", args=[school.pk]),
        {"name": "Updated High School"},
        format="json",
    )

    assert response.status_code == status.HTTP_200_OK

    school.refresh_from_db()

    assert school.name == "Updated High School"


def test_school_delete_disabled(admin_client, school):
    response = admin_client.delete(
        reverse("schools:school-detail", args=[school.pk])
    )

    assert response.status_code == (
        status.HTTP_405_METHOD_NOT_ALLOWED
    )

    assert School.objects.filter(pk=school.pk).exists()


# ============================================================
# ACADEMIC YEAR API TESTS
# ============================================================

def test_create_academic_year(admin_client, school):
    response = admin_client.post(
        reverse("schools:academic-year-list"),
        {
            "school": school.pk,
            "name": "1405",
            "start_date": "2026-03-21",
            "end_date": "2027-03-20",
            "is_active": True,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED


def test_invalid_academic_year_dates(
    admin_client, school
):
    response = admin_client.post(
        reverse("schools:academic-year-list"),
        {
            "school": school.pk,
            "name": "1405",
            "start_date": "2027-03-21",
            "end_date": "2026-03-20",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_second_active_year_rejected(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:academic-year-list"),
        {
            "school": academic_year.school_id,
            "name": "1406",
            "start_date": "2027-03-21",
            "end_date": "2028-03-20",
            "is_active": True,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


# ============================================================
# SCHOOL SETTINGS API TESTS
# ============================================================

def test_create_school_settings(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": academic_year.pk,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["minimum_teacher_workload"] == 0
    assert response.data["maximum_teacher_workload"] == 36


def test_invalid_workload_range(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": academic_year.pk,
            "minimum_teacher_workload": 32,
            "maximum_teacher_workload": 30,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_update_school_settings(
    admin_client, academic_year
):
    settings = SchoolSettings.objects.create(
        academic_year=academic_year,
    )

    response = admin_client.patch(
        reverse(
            "schools:school-settings-detail",
            args=[settings.pk],
        ),
        {"maximum_teacher_workload": 32},
        format="json",
    )

    assert response.status_code == status.HTTP_200_OK

    settings.refresh_from_db()

    assert settings.maximum_teacher_workload == 32


# ============================================================
# UPDATED PRIVATE SCHOOL WORKLOAD TESTS
# ============================================================

def test_private_school_rejects_workload_above_36(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": academic_year.pk,
            "minimum_teacher_workload": 0,
            "maximum_teacher_workload": 37,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert not SchoolSettings.objects.filter(
        academic_year=academic_year
    ).exists()


def test_private_school_accepts_lower_workload(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": academic_year.pk,
            "minimum_teacher_workload": 10,
            "maximum_teacher_workload": 20,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["minimum_teacher_workload"] == 10
    assert response.data["maximum_teacher_workload"] == 20


def test_private_school_accepts_maximum_36(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": academic_year.pk,
            "minimum_teacher_workload": 20,
            "maximum_teacher_workload": 36,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["maximum_teacher_workload"] == 36


def test_null_maximum_workload_rejected(
    admin_client, academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": academic_year.pk,
            "maximum_teacher_workload": None,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_private_workload_invalid_update_rejected(
    admin_client, academic_year
):
    settings = SchoolSettings.objects.create(
        academic_year=academic_year,
    )

    response = admin_client.patch(
        reverse(
            "schools:school-settings-detail",
            args=[settings.pk],
        ),
        {"maximum_teacher_workload": 40},
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST

    settings.refresh_from_db()

    assert settings.maximum_teacher_workload == 36


# ============================================================
# UPDATED PUBLIC SCHOOL WORKLOAD TESTS
# ============================================================

def test_public_school_automatic_workload_defaults(
    admin_client, public_academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": public_academic_year.pk,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["minimum_teacher_workload"] == 24
    assert response.data["maximum_teacher_workload"] == 30

    settings = SchoolSettings.objects.get(
        academic_year=public_academic_year
    )

    assert settings.minimum_teacher_workload == 24
    assert settings.maximum_teacher_workload == 30


def test_public_school_accepts_valid_workload(
    admin_client, public_academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": public_academic_year.pk,
            "minimum_teacher_workload": 25,
            "maximum_teacher_workload": 29,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["minimum_teacher_workload"] == 25
    assert response.data["maximum_teacher_workload"] == 29


def test_public_school_rejects_minimum_below_24(
    admin_client, public_academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": public_academic_year.pk,
            "minimum_teacher_workload": 23,
            "maximum_teacher_workload": 30,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_public_school_rejects_maximum_above_30(
    admin_client, public_academic_year
):
    response = admin_client.post(
        reverse("schools:school-settings-list"),
        {
            "academic_year": public_academic_year.pk,
            "minimum_teacher_workload": 24,
            "maximum_teacher_workload": 31,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_public_school_invalid_update_rejected(
    admin_client, public_academic_year
):
    settings = SchoolSettings.objects.create(
        academic_year=public_academic_year,
        minimum_teacher_workload=24,
        maximum_teacher_workload=30,
    )

    response = admin_client.patch(
        reverse(
            "schools:school-settings-detail",
            args=[settings.pk],
        ),
        {"maximum_teacher_workload": 36},
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST

    settings.refresh_from_db()

    assert settings.maximum_teacher_workload == 30


# ============================================================
# SHIFT API TESTS
# ============================================================

def test_create_shift(admin_client, academic_year):
    response = admin_client.post(
        reverse("schools:shift-list"),
        {
            "academic_year": academic_year.pk,
            "name": "Afternoon Shift",
            "code": "AFTERNOON",
            "start_time": "13:00",
            "end_time": "17:30",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["weekly_capacity"] == 0


def test_invalid_shift_times(admin_client, academic_year):
    response = admin_client.post(
        reverse("schools:shift-list"),
        {
            "academic_year": academic_year.pk,
            "name": "Invalid Shift",
            "code": "INVALID",
            "start_time": "13:00",
            "end_time": "07:00",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


# ============================================================
# SCHEDULE GENERATION API TESTS
# ============================================================

def test_generate_schedule(
    admin_client, shift, schedule_data
):
    response = admin_client.post(
        reverse(
            "schools:shift-generate-schedule",
            args=[shift.pk],
        ),
        schedule_data,
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["working_days"] == 6
    assert response.data["teaching_periods"] == 42
    assert response.data["breaks"] == 6
    assert response.data["total_periods"] == 48


def test_weekly_capacity(
    admin_client, shift, schedule_data
):
    generation_response = admin_client.post(
        reverse(
            "schools:shift-generate-schedule",
            args=[shift.pk],
        ),
        schedule_data,
        format="json",
    )

    assert generation_response.status_code == (
        status.HTTP_201_CREATED
    )

    response = admin_client.get(
        reverse(
            "schools:shift-weekly-capacity",
            args=[shift.pk],
        )
    )

    assert response.status_code == status.HTTP_200_OK
    assert response.data["weekly_capacity"] == 42


def test_schedule_overwrite_rejected(
    admin_client, shift, schedule_data
):
    url = reverse(
        "schools:shift-generate-schedule",
        args=[shift.pk],
    )

    first_response = admin_client.post(
        url, schedule_data, format="json"
    )

    second_response = admin_client.post(
        url, schedule_data, format="json"
    )

    assert first_response.status_code == (
        status.HTTP_201_CREATED
    )

    assert second_response.status_code == (
        status.HTTP_400_BAD_REQUEST
    )

    assert shift.working_days.count() == 6


def test_invalid_schedule_rejected(
    admin_client, shift, schedule_data
):
    schedule_data["periods_per_day"] = 20

    response = admin_client.post(
        reverse(
            "schools:shift-generate-schedule",
            args=[shift.pk],
        ),
        schedule_data,
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert shift.working_days.count() == 0


def test_duplicate_days_rejected(
    admin_client, shift, schedule_data
):
    schedule_data["working_days"] = [0, 0, 1]

    response = admin_client.post(
        reverse(
            "schools:shift-generate-schedule",
            args=[shift.pk],
        ),
        schedule_data,
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_teacher_cannot_generate_schedule(
    api_client, teacher_user, shift, schedule_data
):
    api_client.force_authenticate(user=teacher_user)

    response = api_client.post(
        reverse(
            "schools:shift-generate-schedule",
            args=[shift.pk],
        ),
        schedule_data,
        format="json",
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN
    assert shift.working_days.count() == 0


# ============================================================
# WORKING DAY AND PERIOD API TESTS
# ============================================================

def test_create_working_day(admin_client, shift):
    response = admin_client.post(
        reverse("schools:working-day-list"),
        {
            "shift": shift.pk,
            "day": 0,
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED


def test_create_teaching_period(admin_client, shift):
    day = WorkingDay.objects.create(
        shift=shift,
        day=0,
    )

    response = admin_client.post(
        reverse("schools:teaching-period-list"),
        {
            "working_day": day.pk,
            "number": 1,
            "name": "Period 1",
            "start_time": "07:00",
            "end_time": "07:45",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["duration_minutes"] == 45
    assert response.data["is_teaching_period"] is True


def test_overlapping_period_rejected(
    admin_client, shift
):
    day = WorkingDay.objects.create(
        shift=shift,
        day=0,
    )

    TeachingPeriod.objects.create(
        working_day=day,
        number=1,
        start_time=time(7, 0),
        end_time=time(7, 45),
    )

    response = admin_client.post(
        reverse("schools:teaching-period-list"),
        {
            "working_day": day.pk,
            "number": 2,
            "start_time": "07:30",
            "end_time": "08:15",
        },
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST
# ============================================================
# SCHOOL TYPE TRANSITION TESTS
# ============================================================

def test_incompatible_school_type_change_rejected(
    admin_client, academic_year
):
    SchoolSettings.objects.create(
        academic_year=academic_year,
        minimum_teacher_workload=0,
        maximum_teacher_workload=36,
    )

    school = academic_year.school

    response = admin_client.patch(
        reverse(
            "schools:school-detail",
            args=[school.pk],
        ),
        {"school_type": "public"},
        format="json",
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST

    school.refresh_from_db()

    assert school.school_type == School.SchoolType.PRIVATE


def test_compatible_school_type_change_allowed(
    admin_client, academic_year
):
    SchoolSettings.objects.create(
        academic_year=academic_year,
        minimum_teacher_workload=24,
        maximum_teacher_workload=30,
    )

    school = academic_year.school

    response = admin_client.patch(
        reverse(
            "schools:school-detail",
            args=[school.pk],
        ),
        {"school_type": "public"},
        format="json",
    )

    assert response.status_code == status.HTTP_200_OK

    school.refresh_from_db()

    assert school.school_type == School.SchoolType.PUBLIC


def test_school_type_change_without_settings(
    admin_client, school
):
    response = admin_client.patch(
        reverse(
            "schools:school-detail",
            args=[school.pk],
        ),
        {"school_type": "public"},
        format="json",
    )

    assert response.status_code == status.HTTP_200_OK

    school.refresh_from_db()

    assert school.school_type == School.SchoolType.PUBLIC