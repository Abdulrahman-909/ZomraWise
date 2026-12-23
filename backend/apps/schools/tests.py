
from datetime import date, time

import pytest

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)

from .services import (
    generate_shift_schedule,
    calculate_weekly_capacity,
)


pytestmark = pytest.mark.django_db


# ============================================================
# TEST FIXTURES
# ============================================================

@pytest.fixture
def school():
    return School.objects.create(
        name="Sample High School",
        code="SCH-001",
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


@pytest.fixture
def school_settings(academic_year):
    return SchoolSettings.objects.create(
        academic_year=academic_year,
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
def working_day(shift):
    return WorkingDay.objects.create(
        shift=shift,
        day=WorkingDay.Day.SATURDAY,
    )


# ============================================================
# SCHOOL TESTS
# ============================================================

def test_create_school(school):
    assert school.pk is not None
    assert school.name == "Sample High School"
    assert school.is_active is True


def test_school_string_representation(school):
    assert str(school) == school.name


def test_duplicate_school_code(school):
    with pytest.raises(IntegrityError):
        with transaction.atomic():
            School.objects.create(
                name="Another School",
                code=school.code,
                province="Kabul",
            )


# ============================================================
# ACADEMIC YEAR TESTS
# ============================================================

def test_create_academic_year(academic_year):
    assert academic_year.pk is not None
    assert academic_year.name == "1405"
    assert academic_year.is_active is True


def test_invalid_academic_year_dates(school):
    year = AcademicYear(
        school=school,
        name="1406",
        start_date=date(2027, 3, 21),
        end_date=date(2026, 3, 20),
    )

    with pytest.raises(ValidationError):
        year.full_clean()


def test_duplicate_academic_year(academic_year):
    with pytest.raises(IntegrityError):
        with transaction.atomic():
            AcademicYear.objects.create(
                school=academic_year.school,
                name=academic_year.name,
                start_date=date(2026, 3, 21),
                end_date=date(2027, 3, 20),
            )


def test_only_one_active_academic_year(academic_year):
    with pytest.raises(IntegrityError):
        with transaction.atomic():
            AcademicYear.objects.create(
                school=academic_year.school,
                name="1406",
                start_date=date(2027, 3, 21),
                end_date=date(2028, 3, 20),
                is_active=True,
            )


# ============================================================
# SCHOOL SETTINGS TESTS
# ============================================================

def test_default_teacher_workload(school_settings):
    assert school_settings.minimum_teacher_workload == 0


def test_default_maximum_workload(school_settings):
    assert school_settings.maximum_teacher_workload == 36


def test_default_period_duration(school_settings):
    assert school_settings.default_period_duration == 45


def test_invalid_workload_range(school_settings):
    school_settings.minimum_teacher_workload = 32
    school_settings.maximum_teacher_workload = 30

    with pytest.raises(ValidationError):
        school_settings.full_clean()


def test_valid_workload_range(school_settings):
    school_settings.minimum_teacher_workload = 20
    school_settings.maximum_teacher_workload = 36

    school_settings.full_clean()

    assert school_settings.minimum_teacher_workload == 20
    assert school_settings.maximum_teacher_workload == 36


# ============================================================
# PRIVATE AND PUBLIC SCHOOL WORKLOAD TESTS
# ============================================================

def test_private_school_workload_defaults():
    defaults = SchoolSettings.get_workload_defaults(
        School.SchoolType.PRIVATE
    )

    assert defaults["minimum_teacher_workload"] == 0
    assert defaults["maximum_teacher_workload"] == 36


def test_public_school_workload_defaults():
    defaults = SchoolSettings.get_workload_defaults(
        School.SchoolType.PUBLIC
    )

    assert defaults["minimum_teacher_workload"] == 24
    assert defaults["maximum_teacher_workload"] == 30


def test_private_school_rejects_workload_above_36(
    school_settings,
):
    school_settings.maximum_teacher_workload = 37

    with pytest.raises(ValidationError):
        school_settings.full_clean()


def test_private_school_accepts_lower_workload(
    school_settings,
):
    school_settings.minimum_teacher_workload = 10
    school_settings.maximum_teacher_workload = 20

    school_settings.full_clean()

    assert school_settings.minimum_teacher_workload == 10
    assert school_settings.maximum_teacher_workload == 20


def test_public_school_accepts_valid_workload(
    school_settings,
):
    school = school_settings.academic_year.school
    school.school_type = School.SchoolType.PUBLIC
    school.save()

    school_settings.minimum_teacher_workload = 24
    school_settings.maximum_teacher_workload = 30

    school_settings.full_clean()

    assert school_settings.minimum_teacher_workload == 24
    assert school_settings.maximum_teacher_workload == 30


def test_public_school_rejects_minimum_below_24(
    school_settings,
):
    school = school_settings.academic_year.school
    school.school_type = School.SchoolType.PUBLIC
    school.save()

    school_settings.minimum_teacher_workload = 23
    school_settings.maximum_teacher_workload = 30

    with pytest.raises(ValidationError):
        school_settings.full_clean()


def test_public_school_rejects_maximum_above_30(
    school_settings,
):
    school = school_settings.academic_year.school
    school.school_type = School.SchoolType.PUBLIC
    school.save()

    school_settings.minimum_teacher_workload = 24
    school_settings.maximum_teacher_workload = 31

    with pytest.raises(ValidationError):
        school_settings.full_clean()


def test_negative_minimum_workload_rejected(
    school_settings,
):
    school_settings.minimum_teacher_workload = -1

    with pytest.raises(ValidationError):
        school_settings.full_clean()


def test_zero_maximum_workload_rejected(
    school_settings,
):
    school_settings.maximum_teacher_workload = 0

    with pytest.raises(ValidationError):
        school_settings.full_clean()


def test_null_maximum_workload_rejected(
    school_settings,
):
    school_settings.maximum_teacher_workload = None

    with pytest.raises(ValidationError):
        school_settings.full_clean()


# ============================================================
# SHIFT TESTS
# ============================================================

def test_create_shift(shift):
    assert shift.pk is not None
    assert shift.code == "MORNING"
    assert shift.is_active is True


def test_invalid_shift_time(shift):
    shift.end_time = time(6, 0)

    with pytest.raises(ValidationError):
        shift.full_clean()


# ============================================================
# WORKING DAY TESTS
# ============================================================

def test_create_working_day(working_day):
    assert working_day.pk is not None
    assert working_day.day == WorkingDay.Day.SATURDAY


def test_duplicate_working_day(working_day):
    with pytest.raises(IntegrityError):
        with transaction.atomic():
            WorkingDay.objects.create(
                shift=working_day.shift,
                day=working_day.day,
            )


# ============================================================
# TEACHING PERIOD TESTS
# ============================================================

def test_create_teaching_period(working_day):
    period = TeachingPeriod(
        working_day=working_day,
        number=1,
        name="Period 1",
        start_time=time(7, 0),
        end_time=time(7, 45),
    )

    period.full_clean()
    period.save()

    assert period.pk is not None
    assert period.duration_minutes == 45
    assert period.is_teaching_period is True


def test_break_period(working_day):
    period = TeachingPeriod(
        working_day=working_day,
        number=1,
        period_type=TeachingPeriod.PeriodType.BREAK,
        start_time=time(9, 15),
        end_time=time(9, 30),
    )

    period.full_clean()
    period.save()

    assert period.duration_minutes == 15
    assert period.is_teaching_period is False


def test_period_outside_shift(working_day):
    period = TeachingPeriod(
        working_day=working_day,
        number=1,
        start_time=time(6, 0),
        end_time=time(6, 45),
    )

    with pytest.raises(ValidationError):
        period.full_clean()


def test_overlapping_periods(working_day):
    TeachingPeriod.objects.create(
        working_day=working_day,
        number=1,
        start_time=time(7, 0),
        end_time=time(7, 45),
    )

    period = TeachingPeriod(
        working_day=working_day,
        number=2,
        start_time=time(7, 30),
        end_time=time(8, 15),
    )

    with pytest.raises(ValidationError):
        period.full_clean()


# ============================================================
# SCHEDULE GENERATION TESTS
# ============================================================

def test_generate_weekly_schedule(shift):
    result = generate_shift_schedule(
        shift=shift,
        working_days=[0, 1, 2, 3, 4, 5],
        periods_per_day=7,
        period_duration=45,
        break_after=3,
        break_duration=15,
    )

    assert result["working_days"] == 6
    assert result["teaching_periods"] == 42
    assert result["breaks"] == 6
    assert result["total_periods"] == 48

    assert shift.working_days.count() == 6

    assert TeachingPeriod.objects.filter(
        working_day__shift=shift,
    ).count() == 48


def test_weekly_capacity_excludes_breaks(shift):
    generate_shift_schedule(
        shift=shift,
        working_days=[0, 1, 2, 3, 4, 5],
        periods_per_day=7,
        period_duration=45,
        break_after=3,
        break_duration=15,
    )

    assert calculate_weekly_capacity(shift) == 42


def test_generate_schedule_without_break(shift):
    result = generate_shift_schedule(
        shift=shift,
        working_days=[0, 1, 2, 3, 4, 5],
        periods_per_day=6,
        period_duration=45,
    )

    assert result["teaching_periods"] == 36
    assert result["breaks"] == 0


def test_empty_working_days(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[],
            periods_per_day=7,
            period_duration=45,
        )


def test_invalid_working_day(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0, 8],
            periods_per_day=7,
            period_duration=45,
        )


def test_duplicate_working_days(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0, 0, 1],
            periods_per_day=7,
            period_duration=45,
        )


def test_invalid_period_count(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0],
            periods_per_day=0,
            period_duration=45,
        )


def test_invalid_period_duration(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0],
            periods_per_day=7,
            period_duration=0,
        )


def test_invalid_break_position(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0],
            periods_per_day=7,
            period_duration=45,
            break_after=9,
            break_duration=15,
        )


def test_schedule_exceeds_shift_time(shift):
    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0, 1],
            periods_per_day=10,
            period_duration=60,
        )

    assert shift.working_days.count() == 0


def test_existing_schedule_is_protected(shift):
    generate_shift_schedule(
        shift=shift,
        working_days=[0],
        periods_per_day=6,
        period_duration=45,
    )

    with pytest.raises(ValidationError):
        generate_shift_schedule(
            shift=shift,
            working_days=[0, 1],
            periods_per_day=7,
            period_duration=45,
        )

    assert shift.working_days.count() == 1
    assert calculate_weekly_capacity(shift) == 6


def test_inactive_day_excluded_from_capacity(shift):
    generate_shift_schedule(
        shift=shift,
        working_days=[0, 1],
        periods_per_day=6,
        period_duration=45,
    )

    shift.working_days.filter(day=0).update(
        is_active=False,
    )

    assert calculate_weekly_capacity(shift) == 6


def test_inactive_shift_has_zero_capacity(shift):
    generate_shift_schedule(
        shift=shift,
        working_days=[0, 1],
        periods_per_day=6,
        period_duration=45,
    )

    shift.is_active = False
    shift.save()

    assert calculate_weekly_capacity(shift) == 0
