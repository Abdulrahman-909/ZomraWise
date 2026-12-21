
from rest_framework.permissions import BasePermission


class CanManageSchoolConfiguration(BasePermission):
    """
    Restrict school configuration to system superusers.

    School-specific permissions will be introduced
    when school membership is implemented.
    """

    message = (
        "You do not have permission to manage "
        "school configuration."
    )

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_superuser
        )
