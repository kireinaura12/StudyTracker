from django.urls import path

from .views import SubtestListView

urlpatterns = [
    path("subtests/", SubtestListView.as_view(), name="subtest-list"),
]
