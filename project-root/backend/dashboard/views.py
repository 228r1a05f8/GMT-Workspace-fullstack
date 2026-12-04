from django.apps import apps
from rest_framework.response import Response
from rest_framework.views import APIView

# Django app labels of every member's module
MODULE_APPS = ["module2", "module3", "module4", "module5"]


class DashboardSummaryView(APIView):
    """Returns the total row count of every model inside each module app."""

    def get(self, request):
        counts = {}
        for label in MODULE_APPS:
            try:
                config = apps.get_app_config(label)
                counts[label] = sum(m.objects.count() for m in config.get_models())
            except Exception:
                # app has no models yet, or tables are not migrated yet
                counts[label] = 0
        return Response({"counts": counts, "total": sum(counts.values())})
