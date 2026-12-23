
from django import forms
from django.contrib import admin

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)


# ============================================================
# SCHOOL ADMIN VALIDATION
# ============================================================

class SchoolAdminForm(forms.ModelForm):

    class Meta:
        model = School
        fields = "__all__"

    def clean_school_type(self):
        school_type = self.cleaned_data["school_type"]

        if not self.instance.pk:
            return school_type

        if school_type == self.instance.school_type:
            return school_type

        if school_type == School.SchoolType.PUBLIC:

            configurations = SchoolSettings.objects.filter(
                academic_year__school=self.instance,
            )

            incompatible = configurations.filter(
                minimum_teacher_workload__lt=(
                    SchoolSettings.PUBLIC_MIN_WORKLOAD
                ),
            ).exists() or configurations.filter(
                maximum_teacher_workload__gt=(
                    SchoolSettings.PUBLIC_MAX_WORKLOAD
                ),
            ).exists()

            if incompatible:
                raise forms.ValidationError(
                    "Cannot change to a public school "
                    "while incompatible workload settings "
                    "exist. Update the academic year "
                    "settings first."
                )

        return school_type


# ============================================================
# SCHOOL ADMIN
# ============================================================

@admin.register(School)
class SchoolAdmin(admin.ModelAdmin):

    form = SchoolAdminForm

    list_display = (
        "name",
        "code",
        "school_type",
        "province",
        "is_active",
    )

    list_filter = (
        "school_type",
        "province",
        "is_active",
    )

    search_fields = (
        "name",
        "code",
        "province",
        "director_name",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


# ============================================================
# ACADEMIC YEAR ADMIN
# ============================================================

@admin.register(AcademicYear)
class AcademicYearAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "school",
        "start_date",
        "end_date",
        "is_active",
    )

    list_filter = (
        "school",
        "is_active",
    )

    search_fields = (
        "name",
        "school__name",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


# ============================================================
# SCHOOL SETTINGS ADMIN
# ============================================================

@admin.register(SchoolSettings)
class SchoolSettingsAdmin(admin.ModelAdmin):

    list_display = (
        "academic_year",
        "minimum_teacher_workload",
        "maximum_teacher_workload",
        "default_period_duration",
    )

    search_fields = (
        "academic_year__name",
        "academic_year__school__name",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    def get_changeform_initial_data(self, request):
        initial = super().get_changeform_initial_data(
            request
        )

        academic_year_id = request.GET.get(
            "academic_year"
        )

        if academic_year_id:
            try:
                academic_year = (
                    AcademicYear.objects.select_related(
                        "school"
                    ).get(pk=academic_year_id)
                )

            except (
                AcademicYear.DoesNotExist,
                ValueError,
                TypeError,
            ):
                return initial

            initial.update(
                SchoolSettings.get_workload_defaults(
                    academic_year.school.school_type
                )
            )

        return initial


# ============================================================
# SHIFT ADMIN
# ============================================================

@admin.register(Shift)
class ShiftAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "code",
        "academic_year",
        "start_time",
        "end_time",
        "is_active",
    )

    list_filter = (
        "academic_year",
        "is_active",
    )

    search_fields = (
        "name",
        "code",
        "academic_year__school__name",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


# ============================================================
# WORKING DAY ADMIN
# ============================================================

@admin.register(WorkingDay)
class WorkingDayAdmin(admin.ModelAdmin):

    list_display = (
        "shift",
        "day",
        "is_active",
    )

    list_filter = (
        "shift",
        "day",
        "is_active",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


# ============================================================
# TEACHING PERIOD ADMIN
# ============================================================

@admin.register(TeachingPeriod)
class TeachingPeriodAdmin(admin.ModelAdmin):

    list_display = (
        "working_day",
        "number",
        "name",
        "period_type",
        "start_time",
        "end_time",
        "period_duration",
        "is_active",
    )

    list_filter = (
        "period_type",
        "working_day__shift",
        "is_active",
    )

    search_fields = (
        "name",
        "working_day__shift__name",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    @admin.display(description="Duration (minutes)")
    def period_duration(self, obj):
        return obj.duration_minutes
