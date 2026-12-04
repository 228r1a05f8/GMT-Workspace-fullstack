from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/dashboard/", include("dashboard.urls")),
    path("api/module2/", include("module2.urls")),
    path("api/module3/", include("module3.urls")),
    path("api/module4/", include("module4.urls")),
    path("api/module5/", include("module5.urls")),
]
