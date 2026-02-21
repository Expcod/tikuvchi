from rest_framework import permissions


class IsTailor(permissions.BasePermission):
    """Only allow tailor-role users."""
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "tailor"
        )


class IsTailorOwner(permissions.BasePermission):
    """Only the tailor who owns the object can modify it."""
    def has_object_permission(self, request, view, obj):
        if hasattr(obj, "tailor"):
            return obj.tailor.user == request.user
        if hasattr(obj, "user"):
            return obj.user == request.user
        if hasattr(obj, "portfolio_item"):
            return obj.portfolio_item.tailor.user == request.user
        return False


class IsAdminUser(permissions.BasePermission):
    """Only admin/staff users."""
    def has_permission(self, request, view):
        return request.user and request.user.is_staff
