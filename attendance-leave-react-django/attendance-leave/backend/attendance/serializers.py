from rest_framework import serializers
from .models import Attendance, LeaveRequest


class AttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attendance
        fields = ["id", "employee", "date", "check_in", "check_out", "status"]


class LeaveRequestSerializer(serializers.ModelSerializer):
    days = serializers.IntegerField(read_only=True)

    class Meta:
        model = LeaveRequest
        fields = ["id", "employee", "leave_type", "from_date", "to_date", "days", "reason", "status", "created_at"]
        read_only_fields = ["employee", "status", "created_at"]

    def validate(self, data):
        if data["to_date"] < data["from_date"]:
            raise serializers.ValidationError("'To' date must be on or after 'From' date.")
        return data
