from datetime import datetime

from django.conf import settings
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Attendance, LeaveRequest
from .serializers import AttendanceSerializer, LeaveRequestSerializer

EMP = settings.DEMO_EMPLOYEE


class AttendanceViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    serializer_class = AttendanceSerializer

    def get_queryset(self):
        qs = Attendance.objects.filter(employee=EMP)
        st = self.request.query_params.get("status")
        if st in ("Present", "Late"):
            qs = qs.filter(status=st)
        return qs

    @action(detail=False, methods=["get"])
    def today(self, request):
        rec = Attendance.objects.filter(employee=EMP, date=timezone.localdate()).first()
        return Response(AttendanceSerializer(rec).data if rec else None)

    @action(detail=False, methods=["post"], url_path="check-in")
    def check_in(self, request):
        now = timezone.localtime()
        if Attendance.objects.filter(employee=EMP, date=now.date()).exists():
            return Response({"detail": "Already checked in today."}, status=400)
        limit = datetime.strptime(settings.LATE_AFTER, "%H:%M").time()
        rec = Attendance.objects.create(
            employee=EMP,
            date=now.date(),
            check_in=now.time().replace(microsecond=0),
            status="Late" if now.time() > limit else "Present",
        )
        return Response(AttendanceSerializer(rec).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"], url_path="check-out")
    def check_out(self, request):
        now = timezone.localtime()
        rec = Attendance.objects.filter(employee=EMP, date=now.date()).first()
        if not rec:
            return Response({"detail": "You have not checked in today."}, status=400)
        if rec.check_out:
            return Response({"detail": "Already checked out today."}, status=400)
        rec.check_out = now.time().replace(microsecond=0)
        rec.save()
        return Response(AttendanceSerializer(rec).data)

    @action(detail=False, methods=["get"])
    def summary(self, request):
        today = timezone.localdate()
        month = Attendance.objects.filter(employee=EMP, date__year=today.year, date__month=today.month)
        used = sum(l.days for l in LeaveRequest.objects.filter(employee=EMP, status="Approved"))
        rec = Attendance.objects.filter(employee=EMP, date=today).first()
        return Response({
            "present": month.filter(status="Present").count(),
            "late": month.filter(status="Late").count(),
            "leave_total": settings.LEAVE_ALLOWANCE,
            "leave_balance": settings.LEAVE_ALLOWANCE - used,
            "pending": LeaveRequest.objects.filter(employee=EMP, status="Pending").count(),
            "today": AttendanceSerializer(rec).data if rec else None,
        })


class LeaveRequestViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = LeaveRequestSerializer

    def get_queryset(self):
        qs = LeaveRequest.objects.all()
        if self.request.query_params.get("mine") == "1":
            qs = qs.filter(employee=EMP)
        st = self.request.query_params.get("status")
        if st:
            qs = qs.filter(status=st)
        return qs

    def perform_create(self, serializer):
        serializer.save(employee=EMP)

    def _decide(self, new_status):
        leave = self.get_object()
        if leave.status != "Pending":
            return Response({"detail": "Request already processed."}, status=400)
        leave.status = new_status
        leave.save()
        return Response(LeaveRequestSerializer(leave).data)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        return self._decide("Approved")

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        return self._decide("Rejected")
