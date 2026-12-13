from django.urls import path

from .views import (
    LearningSessionListCreateView,
    LearningSessionDetailView,
    LearningSessionConfirmView
)

urlpatterns = [
    path(
        '',
        LearningSessionListCreateView.as_view(),
        name='learning-session-list-create'
    ),

    path(
        '<int:pk>/',
        LearningSessionDetailView.as_view(),
        name='learning-session-detail'
    ),

    path(
        '<int:pk>/confirm/',
        LearningSessionConfirmView.as_view(),
        name='learning-session-confirm'
    ),
]
