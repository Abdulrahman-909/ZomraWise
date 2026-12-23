
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models


# ============================================================
# SCHOOL
# ============================================================

class School(models.Model):
    """
    General information about a school.
    """

    class SchoolType(models.TextChoices):
        PUBLIC = "public", "Public"
        PRIVATE = "private", "Private"

    name = models.CharField(max_length=200)

    code = models.CharField(
        max_length=30,
        unique=True,
    )

    school_type = models.CharField(
        max_length=20,
        choices=SchoolType.choices,
        default=SchoolType.PRIVATE,
    )

    province = models.CharField(max_length=100)
    district = models.CharField(max_length=100, blank=True)
    address = models.TextField(blank=True)

    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)

    director_name = models.CharField(
        max_length=150,
        blank=True,
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# ============================================================
# ACADEMIC YEAR
# ============================================================

class AcademicYear(models.Model):
    """
    Academic year belonging to a school.
    """

    school = models.ForeignKey(
        School,
        on_delete=models.PROTECT,
        related_name="academic_years",
    )

    name = models.CharField(
        max_length=30,
        help_text="Example: 1405",
    )

    start_date = models.DateField()
    end_date = models.DateField()

    is_active = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-start_date"]

        constraints = [
            models.UniqueConstraint(
                fields=["school", "name"],
                name="unique_school_academic_year",
            ),
            models.UniqueConstraint(
                fields=["school"],
                condition=models.Q(is_active=True),
                name="one_active_academic_year_per_school",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    end_date__gte=models.F("start_date")
                ),
                name="valid_academic_year_dates",
            ),
        ]

    def clean(self):
        super().clean()

        if (
            self.start_date
            and self.end_date
            and self.end_date < self.start_date
        ):
            raise ValidationError({
                "end_date": (
                    "End date cannot be before start date."
                )
            })

    def __str__(self):
        return f"{self.school.name} - {self.name}"


# ============================================================
# SCHOOL SETTINGS
# ============================================================

class SchoolSettings(models.Model):
    """
    Configurable teaching workload rules for an academic year.

    Private schools:
        Maximum: 36 weekly teaching periods.

    Public schools:
        Minimum: 24 weekly teaching periods.
        Maximum: 30 weekly teaching periods.

    Individual administrative workload exceptions
    will be managed in the teacher management module.
    """

    PRIVATE_MIN_WORKLOAD = 0
    PRIVATE_MAX_WORKLOAD = 36

    PUBLIC_MIN_WORKLOAD = 24
    PUBLIC_MAX_WORKLOAD = 30

    academic_year = models.OneToOneField(
        AcademicYear,
        on_delete=models.PROTECT,
        related_name="settings",
    )

    minimum_teacher_workload = models.PositiveSmallIntegerField(
        default=0,
        help_text="Minimum weekly teaching periods.",
    )

    maximum_teacher_workload = models.PositiveSmallIntegerField(
        default=36,
        validators=[MinValueValidator(1)],
        help_text="Maximum weekly teaching periods.",
    )

    default_period_duration = models.PositiveSmallIntegerField(
        default=45,
        validators=[MinValueValidator(1)],
        help_text="Default teaching period duration in minutes.",
    )

    prioritize_specialization = models.BooleanField(
        default=True,
    )

    allow_secondary_subjects = models.BooleanField(
        default=True,
    )

    balance_teacher_workloads = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "School settings"
        verbose_name_plural = "School settings"

        constraints = [
            models.CheckConstraint(
                condition=models.Q(
                    minimum_teacher_workload__gte=0
                ),
                name="nonnegative_minimum_teacher_workload",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    maximum_teacher_workload__gte=1,
                    maximum_teacher_workload__lte=36,
                ),
                name="valid_maximum_teacher_workload",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    maximum_teacher_workload__gte=models.F(
                        "minimum_teacher_workload"
                    )
                ),
                name="valid_teacher_workload_range",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    default_period_duration__gte=1
                ),
                name="positive_default_period_duration",
            ),
        ]

    @classmethod
    def get_workload_defaults(cls, school_type):
        if school_type == School.SchoolType.PUBLIC:
            return {
                "minimum_teacher_workload": (
                    cls.PUBLIC_MIN_WORKLOAD
                ),
                "maximum_teacher_workload": (
                    cls.PUBLIC_MAX_WORKLOAD
                ),
            }

        if school_type == School.SchoolType.PRIVATE:
            return {
                "minimum_teacher_workload": (
                    cls.PRIVATE_MIN_WORKLOAD
                ),
                "maximum_teacher_workload": (
                    cls.PRIVATE_MAX_WORKLOAD
                ),
            }

        raise ValidationError("Invalid school type.")

    def clean(self):
        super().clean()

        errors = {}

        minimum = self.minimum_teacher_workload
        maximum = self.maximum_teacher_workload

        if minimum is not None and minimum < 0:
            errors["minimum_teacher_workload"] = (
                "Minimum workload cannot be negative."
            )

        if maximum is not None:
            if maximum < 1:
                errors["maximum_teacher_workload"] = (
                    "Maximum workload must be positive."
                )

            elif maximum > self.PRIVATE_MAX_WORKLOAD:
                errors["maximum_teacher_workload"] = (
                    "A teacher cannot teach more than "
                    "36 periods per week."
                )

        if (
            minimum is not None
            and maximum is not None
            and maximum < minimum
        ):
            errors["maximum_teacher_workload"] = (
                "Maximum workload cannot be less "
                "than minimum workload."
            )

        if self.academic_year_id:
            school_type = (
                self.academic_year.school.school_type
            )

            if school_type == School.SchoolType.PUBLIC:

                if (
                    minimum is not None
                    and minimum < self.PUBLIC_MIN_WORKLOAD
                ):
                    errors["minimum_teacher_workload"] = (
                        "Public school teachers must teach "
                        "at least 24 periods per week."
                    )

                if (
                    maximum is not None
                    and maximum > self.PUBLIC_MAX_WORKLOAD
                ):
                    errors["maximum_teacher_workload"] = (
                        "Public school teachers cannot teach "
                        "more than 30 periods per week."
                    )

        if errors:
            raise ValidationError(errors)

    def __str__(self):
        return f"Settings - {self.academic_year}"


# ============================================================
# SHIFT
# ============================================================

class Shift(models.Model):
    """
    Educational shift within an academic year.
    """

    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.PROTECT,
        related_name="shifts",
    )

    name = models.CharField(max_length=100)
    code = models.CharField(max_length=30)

    start_time = models.TimeField()
    end_time = models.TimeField()

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["start_time", "name"]

        constraints = [
            models.UniqueConstraint(
                fields=["academic_year", "code"],
                name="unique_shift_code_per_year",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    end_time__gt=models.F("start_time")
                ),
                name="valid_shift_time_range",
            ),
        ]

    def clean(self):
        super().clean()

        if (
            self.start_time
            and self.end_time
            and self.end_time <= self.start_time
        ):
            raise ValidationError({
                "end_time": (
                    "Shift end time must be after start time."
                )
            })

    def __str__(self):
        return f"{self.academic_year} - {self.name}"


# ============================================================
# WORKING DAY
# ============================================================

class WorkingDay(models.Model):
    """
    Configurable working day for an educational shift.
    """

    class Day(models.IntegerChoices):
        SATURDAY = 0, "Saturday"
        SUNDAY = 1, "Sunday"
        MONDAY = 2, "Monday"
        TUESDAY = 3, "Tuesday"
        WEDNESDAY = 4, "Wednesday"
        THURSDAY = 5, "Thursday"
        FRIDAY = 6, "Friday"

    shift = models.ForeignKey(
        Shift,
        on_delete=models.PROTECT,
        related_name="working_days",
    )

    day = models.PositiveSmallIntegerField(
        choices=Day.choices,
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["day"]

        constraints = [
            models.UniqueConstraint(
                fields=["shift", "day"],
                name="unique_working_day_per_shift",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    day__gte=0,
                    day__lte=6,
                ),
                name="valid_working_day_number",
            ),
        ]

    def __str__(self):
        return f"{self.shift.name} - {self.get_day_display()}"


# ============================================================
# TEACHING PERIOD
# ============================================================

class TeachingPeriod(models.Model):
    """
    Teaching period or break within a working day.
    """

    class PeriodType(models.TextChoices):
        LESSON = "lesson", "Lesson"
        BREAK = "break", "Break"

    working_day = models.ForeignKey(
        WorkingDay,
        on_delete=models.PROTECT,
        related_name="periods",
    )

    number = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1)],
    )

    name = models.CharField(
        max_length=100,
        blank=True,
    )

    period_type = models.CharField(
        max_length=10,
        choices=PeriodType.choices,
        default=PeriodType.LESSON,
    )

    start_time = models.TimeField()
    end_time = models.TimeField()

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["number"]

        constraints = [
            models.UniqueConstraint(
                fields=["working_day", "number"],
                name="unique_period_number_per_day",
            ),
            models.CheckConstraint(
                condition=models.Q(number__gte=1),
                name="positive_period_number",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    end_time__gt=models.F("start_time")
                ),
                name="valid_period_time_range",
            ),
            models.CheckConstraint(
                condition=models.Q(
                    period_type__in=["lesson", "break"]
                ),
                name="valid_period_type",
            ),
        ]

    def clean(self):
        super().clean()

        errors = {}

        if not self.start_time or not self.end_time:
            return

        if self.end_time <= self.start_time:
            errors["end_time"] = (
                "Period end time must be after start time."
            )

        if self.working_day_id:
            shift = self.working_day.shift

            if self.start_time < shift.start_time:
                errors["start_time"] = (
                    "Period cannot start before the shift."
                )

            if self.end_time > shift.end_time:
                errors["end_time"] = (
                    "Period cannot end after the shift."
                )

            overlapping_periods = (
                TeachingPeriod.objects.filter(
                    working_day_id=self.working_day_id,
                    is_active=True,
                    start_time__lt=self.end_time,
                    end_time__gt=self.start_time,
                )
                .exclude(pk=self.pk)
            )

            if self.is_active and overlapping_periods.exists():
                errors["start_time"] = (
                    "This period overlaps another active period."
                )

        if errors:
            raise ValidationError(errors)

    @property
    def duration_minutes(self):
        start = (
            self.start_time.hour * 60
            + self.start_time.minute
        )

        end = (
            self.end_time.hour * 60
            + self.end_time.minute
        )

        return end - start

    @property
    def is_teaching_period(self):
        return self.period_type == self.PeriodType.LESSON

    def __str__(self):
        return (
            f"{self.working_day} - "
            f"Period {self.number}"
        )
