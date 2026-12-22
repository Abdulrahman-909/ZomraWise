
from datetime import date

import pytest

from django.contrib import admin

from .admin import SchoolAdminForm

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)


pytestmark = pytest.mark.django_db


@pytest.fixture
def school():
    return School.objects.create(
        name="Sample School",
        code="SCH-ADMIN-001",
        province="Kabul",
        school_type=School.SchoolType.PRIVATE,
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


def school_form_data(school, school_type):
    return {
        "name": school.name,
        "code": school.code,
        "school_type": school_type,
        "province": school.province,
        "is_active": True,
    }


def test_all_school_models_registered():
    models = [
        School,
        AcademicYear,
        SchoolSettings,
        Shift,
        WorkingDay,
        TeachingPeriod,
    ]

    for model in models:
        assert admin.site.is_registered(model)


def test_admin_rejects_incompatible_school_type_change(
    school,
    academic_year,
):
    SchoolSettings.objects.create(
        academic_year=academic_year,
        minimum_teacher_workload=0,
        maximum_teacher_workload=36,
    )

    form = SchoolAdminForm(
        data=school_form_data(school, "public"),
        instance=school,
    )

    assert not form.is_valid()
    assert "school_type" in form.errors

    school.refresh_from_db()

    assert school.school_type == School.SchoolType.PRIVATE


def test_admin_allows_compatible_school_type_change(
    school,
    academic_year,
):
    SchoolSettings.objects.create(
        academic_year=academic_year,
        minimum_teacher_workload=24,
        maximum_teacher_workload=30,
    )

    form = SchoolAdminForm(
        data=school_form_data(school, "public"),
        instance=school,
    )

    assert form.is_valid(), form.errors

    form.save()

    school.refresh_from_db()

    assert school.school_type == School.SchoolType.PUBLIC


def test_admin_allows_type_change_without_settings(
    school,
):
    form = SchoolAdminForm(
        data=school_form_data(school, "public"),
        instance=school,
    )

    assert form.is_valid(), form.errors

    form.save()

    school.refresh_from_db()

    assert school.school_type == School.SchoolType.PUBLIC
