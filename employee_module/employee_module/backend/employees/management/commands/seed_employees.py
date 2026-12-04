from datetime import date

from django.core.management.base import BaseCommand

from employees.models import Employee

SAMPLE = [
    ("Asha", "Rao", "asha.rao@example.com", "9876500001", "HR", "HR Executive", date(2022, 3, 14), "42000", "Active", "Banjara Hills, Hyderabad"),
    ("Ravi", "Kumar", "ravi.kumar@example.com", "9876500002", "Engineering", "Software Engineer", date(2021, 7, 1), "78000", "Active", "Madhapur, Hyderabad"),
    ("Sneha", "Reddy", "sneha.reddy@example.com", "9876500003", "Finance", "Accountant", date(2020, 11, 23), "56000", "Active", "Kukatpally, Hyderabad"),
    ("Imran", "Khan", "imran.khan@example.com", "9876500004", "Engineering", "Team Lead", date(2019, 5, 9), "112000", "Active", "Gachibowli, Hyderabad"),
    ("Priya", "Nair", "priya.nair@example.com", "9876500005", "Marketing", "Content Strategist", date(2023, 1, 30), "48000", "Inactive", "Secunderabad"),
    ("Karthik", "Varma", "karthik.varma@example.com", "9876500006", "Sales", "Sales Manager", date(2018, 9, 17), "92000", "Active", "Jubilee Hills, Hyderabad"),
]


class Command(BaseCommand):
    help = "Adds a few sample employees so the list page is not empty."

    def handle(self, *args, **options):
        created = 0
        for f, l, email, phone, dept, desig, doj, sal, status, addr in SAMPLE:
            _, was_created = Employee.objects.get_or_create(
                email=email,
                defaults=dict(first_name=f, last_name=l, phone=phone, department=dept,
                              designation=desig, date_of_joining=doj, salary=sal,
                              status=status, address=addr),
            )
            created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f"Added {created} sample employees."))
