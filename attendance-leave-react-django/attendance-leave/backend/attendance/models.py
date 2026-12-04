from django.db import models


class Attendance(models.Model):
    STATUS = [("Present", "Present"), ("Late", "Late")]

    employee = models.CharField(max_length=100)
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS, default="Present")

    class Meta:
        ordering = ["-date"]
        unique_together = ("employee", "date")

    def __str__(self):
        return f"{self.employee} {self.date}"


class LeaveRequest(models.Model):
    TYPES = [("Casual", "Casual"), ("Sick", "Sick"), ("Annual", "Annual")]
    STATUS = [("Pending", "Pending"), ("Approved", "Approved"), ("Rejected", "Rejected")]

    employee = models.CharField(max_length=100)
    leave_type = models.CharField(max_length=10, choices=TYPES)
    from_date = models.DateField()
    to_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=10, choices=STATUS, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def days(self):
        return (self.to_date - self.from_date).days + 1

    def __str__(self):
        return f"{self.employee} {self.leave_type} {self.from_date}"
