from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model for ZomraWise.

    Provides the foundation for authentication
    and role-based access control.
    """

    class Role(models.TextChoices):
        ADMIN = "admin", "Administrator"
        DIRECTOR = "director", "School Director"
        DEPUTY = "deputy", "Deputy Director"
        ACADEMIC_MANAGER = "academic_manager", "Academic Manager"
        TEACHER = "teacher", "Teacher"

    role = models.CharField(
        max_length=30,
        choices=Role.choices,
        default=Role.TEACHER,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.get_full_name() or self.username