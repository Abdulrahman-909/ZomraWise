
from rest_framework.routers import DefaultRouter

from .views import (
    SchoolViewSet,
    AcademicYearViewSet,
    SchoolSettingsViewSet,
    ShiftViewSet,
    WorkingDayViewSet,
    TeachingPeriodViewSet,
)


app_name = "schools"

router = DefaultRouter()

router.register(
    "schools",
    SchoolViewSet,
    basename="school",
)

router.register(
    "academic-years",
    AcademicYearViewSet,
    basename="academic-year",
)

router.register(
    "settings",
    SchoolSettingsViewSet,
    basename="school-settings",
)

router.register(
    "shifts",
    ShiftViewSet,
    basename="shift",
)

router.register(
    "working-days",
    WorkingDayViewSet,
    basename="working-day",
)

router.register(
    "teaching-periods",
    TeachingPeriodViewSet,
    basename="teaching-period",
)

urlpatterns = router.urls
