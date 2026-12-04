from django.urls import path, include
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
# Member 3: register your viewsets here, for example:
# from .views import YourModelViewSet
# router.register("items", YourModelViewSet)

urlpatterns = [
    path("", include(router.urls)),
]
