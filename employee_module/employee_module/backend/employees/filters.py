import django_filters

from .models import Employee


class EmployeeFilter(django_filters.FilterSet):
    # /api/employees/?department=HR&status=Active&designation=dev
    department = django_filters.CharFilter(field_name="department", lookup_expr="iexact")
    status = django_filters.CharFilter(field_name="status", lookup_expr="iexact")
    designation = django_filters.CharFilter(field_name="designation", lookup_expr="icontains")

    class Meta:
        model = Employee
        fields = ["department", "status", "designation"]
