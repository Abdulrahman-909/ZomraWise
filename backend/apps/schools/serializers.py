
from django.core.exceptions import ValidationError
from rest_framework import serializers

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)

from .services import calculate_weekly_capacity


# ============================================================
# BASE MODEL VALIDATION
# ============================================================

class ValidatedModelSerializer(serializers.ModelSerializer):
    """
    Run Django model validation before saving API data.
    """

    def validate(self, attrs):
        attrs = super().validate(attrs)

        if self.instance is None:
            instance = self.Meta.model(**attrs)
        else:
            instance = self.Meta.model()

            for field in self.Meta.model._meta.concrete_fields:
                setattr(
                    instance,
                    field.attname,
                    getattr(self.instance, field.attname),
                )

            instance._state.adding = False
            instance._state.db = self.instance._state.db

            for field, value in attrs.items():
                setattr(instance, field, value)

        try:
            instance.full_clean()
        except ValidationError as exc:
            errors = exc.message_dict

            if "__all__" in errors:
                errors["non_field_errors"] = errors.pop(
                    "__all__"
                )

            raise serializers.ValidationError(errors)

        return attrs


# ============================================================
# SCHOOL SERIALIZER
# ============================================================

class SchoolSerializer(ValidatedModelSerializer):

    school_type_display = serializers.CharField(
        source="get_school_type_display",
        read_only=True,
    )

    def validate(self, attrs):
        attrs = super().validate(attrs)

        if self.instance is None:
            return attrs

        new_school_type = attrs.get(
            "school_type",
            self.instance.school_type,
        )

        if new_school_type == self.instance.school_type:
            return attrs

        if new_school_type == School.SchoolType.PUBLIC:
            configurations = SchoolSettings.objects.filter(
                academic_year__school=self.instance,
            )

            incompatible = configurations.filter(
                minimum_teacher_workload__lt=24,
            ).exists() or configurations.filter(
                maximum_teacher_workload__gt=30,
            ).exists()

            if incompatible:
                raise serializers.ValidationError({
                    "school_type": (
                        "Cannot change to a public school "
                        "while incompatible workload "
                        "settings exist. Update the "
                        "academic year settings first."
                    )
                })

        return attrs

    class Meta:
        model = School

        fields = [
            "id",
            "name",
            "code",
            "school_type",
            "school_type_display",
            "province",
            "district",
            "address",
            "phone",
            "email",
            "director_name",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# ============================================================
# ACADEMIC YEAR SERIALIZER
# ============================================================

class AcademicYearSerializer(ValidatedModelSerializer):

    school_name = serializers.CharField(
        source="school.name",
        read_only=True,
    )

    class Meta:
        model = AcademicYear

        fields = [
            "id",
            "school",
            "school_name",
            "name",
            "start_date",
            "end_date",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# ============================================================
# SCHOOL SETTINGS SERIALIZER
# ============================================================

class SchoolSettingsSerializer(ValidatedModelSerializer):

    academic_year_name = serializers.CharField(
        source="academic_year.name",
        read_only=True,
    )
    def validate(self, attrs):
        if self.instance is None:
            academic_year = attrs.get("academic_year")

            if academic_year is not None:
                defaults = SchoolSettings.get_workload_defaults(
                    academic_year.school.school_type
                )

                for field, value in defaults.items():
                    attrs.setdefault(field, value)

        return super().validate(attrs)

    class Meta:
        model = SchoolSettings

        fields = [
            "id",
            "academic_year",
            "academic_year_name",
            "minimum_teacher_workload",
            "maximum_teacher_workload",
            "default_period_duration",
            "prioritize_specialization",
            "allow_secondary_subjects",
            "balance_teacher_workloads",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# ============================================================
# SHIFT SERIALIZER
# ============================================================

class ShiftSerializer(ValidatedModelSerializer):

    academic_year_name = serializers.CharField(
        source="academic_year.name",
        read_only=True,
    )

    weekly_capacity = serializers.SerializerMethodField()

    class Meta:
        model = Shift

        fields = [
            "id",
            "academic_year",
            "academic_year_name",
            "name",
            "code",
            "start_time",
            "end_time",
            "is_active",
            "weekly_capacity",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def get_weekly_capacity(self, obj):
        return calculate_weekly_capacity(obj)


# ============================================================
# WORKING DAY SERIALIZER
# ============================================================

class WorkingDaySerializer(ValidatedModelSerializer):

    day_display = serializers.CharField(
        source="get_day_display",
        read_only=True,
    )

    shift_name = serializers.CharField(
        source="shift.name",
        read_only=True,
    )

    class Meta:
        model = WorkingDay

        fields = [
            "id",
            "shift",
            "shift_name",
            "day",
            "day_display",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# ============================================================
# TEACHING PERIOD SERIALIZER
# ============================================================

class TeachingPeriodSerializer(ValidatedModelSerializer):

    duration_minutes = serializers.IntegerField(
        read_only=True,
    )

    is_teaching_period = serializers.BooleanField(
        read_only=True,
    )

    period_type_display = serializers.CharField(
        source="get_period_type_display",
        read_only=True,
    )

    class Meta:
        model = TeachingPeriod

        fields = [
            "id",
            "working_day",
            "number",
            "name",
            "period_type",
            "period_type_display",
            "start_time",
            "end_time",
            "duration_minutes",
            "is_teaching_period",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# ============================================================
# AUTOMATIC SCHEDULE GENERATION
# ============================================================

class GenerateScheduleSerializer(serializers.Serializer):

    working_days = serializers.ListField(
        child=serializers.IntegerField(
            min_value=0,
            max_value=6,
        ),
        min_length=1,
        max_length=7,
    )

    periods_per_day = serializers.IntegerField(
        min_value=1,
        max_value=24,
    )

    period_duration = serializers.IntegerField(
        min_value=1,
        max_value=180,
    )

    break_after = serializers.IntegerField(
        min_value=1,
        required=False,
        allow_null=True,
        default=None,
    )

    break_duration = serializers.IntegerField(
        min_value=0,
        max_value=180,
        required=False,
        default=0,
    )

    def validate_working_days(self, value):
        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                "Duplicate working days are not allowed."
            )

        return value

    def validate(self, attrs):
        break_after = attrs.get("break_after")
        break_duration = attrs.get("break_duration", 0)
        periods_per_day = attrs["periods_per_day"]

        if break_duration > 0:
            if (
                break_after is None
                or break_after >= periods_per_day
            ):
                raise serializers.ValidationError({
                    "break_after": "Invalid break position."
                })

        elif break_after is not None:
            raise serializers.ValidationError({
                "break_duration": (
                    "A break position requires "
                    "a positive break duration."
                )
            })

        return attrs
