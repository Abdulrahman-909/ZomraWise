
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction

from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import (
    ValidationError as APIValidationError,
)

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)

from .serializers import (
    SchoolSerializer,
    AcademicYearSerializer,
    SchoolSettingsSerializer,
    ShiftSerializer,
    WorkingDaySerializer,
    TeachingPeriodSerializer,
    GenerateScheduleSerializer,
)

from .permissions import CanManageSchoolConfiguration

from .services import (
    generate_shift_schedule,
    calculate_weekly_capacity,
)


# ============================================================
# BASE VIEWSET
# ============================================================

class ConfigurationViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [
        CanManageSchoolConfiguration,
    ]

    def perform_create(self, serializer):
        try:
            with transaction.atomic():
                serializer.save()
        except IntegrityError:
            raise APIValidationError(
                "The record conflicts with an existing "
                "configuration or database constraint."
            )

    def perform_update(self, serializer):
        try:
            with transaction.atomic():
                serializer.save()
        except IntegrityError:
            raise APIValidationError(
                "The update conflicts with an existing "
                "configuration or database constraint."
            )


# ============================================================
# SCHOOL VIEWSET
# ============================================================

class SchoolViewSet(ConfigurationViewSet):

    queryset = School.objects.all()

    serializer_class = SchoolSerializer


# ============================================================
# ACADEMIC YEAR VIEWSET
# ============================================================

class AcademicYearViewSet(ConfigurationViewSet):

    queryset = AcademicYear.objects.select_related(
        "school"
    ).all()

    serializer_class = AcademicYearSerializer


# ============================================================
# SCHOOL SETTINGS VIEWSET
# ============================================================

class SchoolSettingsViewSet(ConfigurationViewSet):

    queryset = SchoolSettings.objects.select_related(
        "academic_year",
        "academic_year__school",
    ).all()

    serializer_class = SchoolSettingsSerializer


# ============================================================
# SHIFT VIEWSET
# ============================================================

class ShiftViewSet(ConfigurationViewSet):

    queryset = Shift.objects.select_related(
        "academic_year",
        "academic_year__school",
    ).all()

    serializer_class = ShiftSerializer

    @action(
        detail=True,
        methods=["post"],
        url_path="generate-schedule",
    )
    def generate_schedule(self, request, pk=None):
        shift = self.get_object()

        serializer = GenerateScheduleSerializer(
            data=request.data,
        )

        serializer.is_valid(raise_exception=True)

        try:
            result = generate_shift_schedule(
                shift=shift,
                **serializer.validated_data,
            )

        except ValidationError as exc:
            raise APIValidationError(exc.messages)

        except IntegrityError:
            raise APIValidationError(
                "The schedule conflicts with "
                "an existing configuration."
            )

        return Response(
            result,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["get"],
        url_path="weekly-capacity",
    )
    def weekly_capacity(self, request, pk=None):
        shift = self.get_object()

        return Response({
            "shift_id": shift.pk,
            "shift_name": shift.name,
            "weekly_capacity": (
                calculate_weekly_capacity(shift)
            ),
        })


# ============================================================
# WORKING DAY VIEWSET
# ============================================================

class WorkingDayViewSet(ConfigurationViewSet):

    queryset = WorkingDay.objects.select_related(
        "shift",
        "shift__academic_year",
    ).all()

    serializer_class = WorkingDaySerializer


# ============================================================
# TEACHING PERIOD VIEWSET
# ============================================================

class TeachingPeriodViewSet(ConfigurationViewSet):

    queryset = TeachingPeriod.objects.select_related(
        "working_day",
        "working_day__shift",
    ).all()

    serializer_class = TeachingPeriodSerializer
