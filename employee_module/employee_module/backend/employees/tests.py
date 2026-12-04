from rest_framework.test import APITestCase

from .models import Employee


class EmployeeApiTests(APITestCase):
    def setUp(self):
        self.payload = {
            "first_name": "Asha",
            "last_name": "Rao",
            "email": "asha@example.com",
            "phone": "9876543210",
            "department": "HR",
            "designation": "HR Executive",
            "date_of_joining": "2024-01-15",
            "salary": "45000.00",
            "status": "Active",
            "address": "Hyderabad",
        }

    def test_create_and_list(self):
        res = self.client.post("/api/employees/", self.payload, format="json")
        self.assertEqual(res.status_code, 201)
        res = self.client.get("/api/employees/")
        self.assertEqual(len(res.json()), 1)

    def test_search_and_filter(self):
        Employee.objects.create(**self.payload)
        res = self.client.get("/api/employees/?search=asha")
        self.assertEqual(len(res.json()), 1)
        res = self.client.get("/api/employees/?department=Finance")
        self.assertEqual(len(res.json()), 0)

    def test_edit_and_delete(self):
        emp = Employee.objects.create(**self.payload)
        res = self.client.patch(f"/api/employees/{emp.id}/", {"designation": "HR Manager"}, format="json")
        self.assertEqual(res.status_code, 200)
        res = self.client.delete(f"/api/employees/{emp.id}/")
        self.assertEqual(res.status_code, 204)
