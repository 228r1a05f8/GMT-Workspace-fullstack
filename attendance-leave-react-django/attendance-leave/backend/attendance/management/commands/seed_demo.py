from datetime import date, time, timedelta

from django.conf import settings
from django.core.management.base import BaseCommand

from attendance.models import Attendance, LeaveRequest


class Command(BaseCommand):
    help = "Insert demo attendance and leave data"

    def handle(self, *args, **options):
        emp = settings.DEMO_EMPLOYEE
        for i in range(1, 15):
            d = date.today() - timedelta(days=i)
            if d.weekday() >= 5:
                continue
            late = i % 4 == 0
            Attendance.objects.get_or_create(
                employee=emp, date=d,
                defaults=dict(
                    check_in=time(9, 42) if late else time(9, i % 10),
                    check_out=time(17, 30 + i % 20),
                    status="Late" if late else "Present",
                ),
            )
        if not LeaveRequest.objects.exists():
            t = date.today()
            LeaveRequest.objects.create(employee=emp, leave_type="Sick", from_date=t - timedelta(days=20),
                                        to_date=t - timedelta(days=19), reason="Fever", status="Approved")
            LeaveRequest.objects.create(employee="Priya Sharma", leave_type="Casual", from_date=t + timedelta(days=7),
                                        to_date=t + timedelta(days=9), reason="Family function")
            LeaveRequest.objects.create(employee="Ravi Kumar", leave_type="Annual", from_date=t + timedelta(days=15),
                                        to_date=t + timedelta(days=22), reason="Vacation")
        self.stdout.write(self.style.SUCCESS("Demo data added."))
