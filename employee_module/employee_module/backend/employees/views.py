from rest_framework import filters, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .filters import EmployeeFilter
from .models import Employee
from .serializers import EmployeeSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
    """
    GET    /api/employees/               list  (supports ?search= & ?department= & ?status=)
    POST   /api/employees/               add
    GET    /api/employees/<id>/          profile
    PUT    /api/employees/<id>/          edit (full)
    PATCH  /api/employees/<id>/          edit (partial)
    DELETE /api/employees/<id>/          delete
    GET    /api/employees/departments/   list of distinct departments
    """

    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EmployeeFilter
    search_fields = ["first_name", "last_name", "email", "phone", "department", "designation"]
    ordering_fields = ["id", "first_name", "last_name", "department", "date_of_joining", "salary"]

    @action(detail=False, methods=["get"])
    def departments(self, request):
        names = (
            Employee.objects.exclude(department="")
            .values_list("department", flat=True)
            .distinct()
            .order_by("department")
        )
        return Response(list(names))
