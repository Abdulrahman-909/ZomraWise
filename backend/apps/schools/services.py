
from datetime import datetime, timedelta

from django.core.exceptions import ValidationError
from django.db import transaction

from .models import Shift, WorkingDay, TeachingPeriod


@transaction.atomic
def generate_shift_schedule(
    *,
    shift,
    working_days,
    periods_per_day,
    period_duration,
    break_after=None,
    break_duration=0,
):
    """
    Generate working days and teaching periods for a shift.

    Existing schedules are protected against accidental
    replacement.
    """

    shift = Shift.objects.select_for_update().get(
        pk=shift.pk
    )

    shift.full_clean()

    working_days = list(working_days)

    if not working_days:
        raise ValidationError(
            "Select at least one working day."
        )

    if any(
        day not in WorkingDay.Day.values
        for day in working_days
    ):
        raise ValidationError(
            "Invalid working day."
        )

    if len(working_days) != len(set(working_days)):
        raise ValidationError(
            "Duplicate working days are not allowed."
        )

    if periods_per_day < 1:
        raise ValidationError(
            "At least one teaching period is required."
        )

    if period_duration < 1:
        raise ValidationError(
            "Period duration must be positive."
        )

    if break_duration < 0:
        raise ValidationError(
            "Break duration cannot be negative."
        )

    if break_duration > 0:
        if (
            break_after is None
            or not 1 <= break_after < periods_per_day
        ):
            raise ValidationError(
                "Invalid break position."
            )

    if break_duration == 0 and break_after is not None:
        raise ValidationError(
            "A break position requires a positive duration."
        )

    if shift.working_days.exists():
        raise ValidationError(
            "This shift already has a schedule. "
            "Existing schedules cannot be overwritten."
        )

    reference_date = datetime.today().date()

    shift_start = datetime.combine(
        reference_date,
        shift.start_time,
    )

    shift_end = datetime.combine(
        reference_date,
        shift.end_time,
    )

    required_duration = timedelta(
        minutes=(
            periods_per_day * period_duration
            + break_duration
        )
    )

    if shift_start + required_duration > shift_end:
        raise ValidationError(
            "The requested periods and break "
            "exceed the available shift time."
        )

    created_days = []
    total_lessons = 0
    total_breaks = 0

    for day in sorted(working_days):

        working_day = WorkingDay(
            shift=shift,
            day=day,
            is_active=True,
        )

        working_day.full_clean()
        working_day.save()

        created_days.append(working_day)

        current_time = shift_start
        sequence = 1

        for lesson_number in range(
            1, periods_per_day + 1
        ):

            end_time = current_time + timedelta(
                minutes=period_duration
            )

            period = TeachingPeriod(
                working_day=working_day,
                number=sequence,
                name=f"Period {lesson_number}",
                period_type=TeachingPeriod.PeriodType.LESSON,
                start_time=current_time.time(),
                end_time=end_time.time(),
                is_active=True,
            )

            period.full_clean()
            period.save()

            total_lessons += 1
            sequence += 1
            current_time = end_time

            if (
                break_duration > 0
                and lesson_number == break_after
            ):

                break_end = current_time + timedelta(
                    minutes=break_duration
                )

                break_period = TeachingPeriod(
                    working_day=working_day,
                    number=sequence,
                    name="Break",
                    period_type=TeachingPeriod.PeriodType.BREAK,
                    start_time=current_time.time(),
                    end_time=break_end.time(),
                    is_active=True,
                )

                break_period.full_clean()
                break_period.save()

                total_breaks += 1
                sequence += 1
                current_time = break_end

    return {
        "shift_id": shift.pk,
        "working_days": len(created_days),
        "teaching_periods": total_lessons,
        "breaks": total_breaks,
        "total_periods": total_lessons + total_breaks,
    }


def calculate_weekly_capacity(shift):
    """
    Count active teaching periods, excluding breaks.
    """

    return TeachingPeriod.objects.filter(
        working_day__shift=shift,
        working_day__shift__is_active=True,
        working_day__is_active=True,
        period_type=TeachingPeriod.PeriodType.LESSON,
        is_active=True,
    ).count()
