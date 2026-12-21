from django.contrib import admin

from .models import (
    School,
    AcademicYear,
    SchoolSettings,
    Shift,
    WorkingDay,
    TeachingPeriod,
)


admin.site.register(School)
admin.site.register(AcademicYear)
admin.site.register(SchoolSettings)
admin.site.register(Shift)
admin.site.register(WorkingDay)
admin.site.register(TeachingPeriod)