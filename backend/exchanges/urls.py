from django.urls import path

from .views import (
    ExchangeRequestListCreateView,
    ExchangeRequestDetailView,
    ExchangeRequestRespondView
)

urlpatterns = [
    path(
        '',
        ExchangeRequestListCreateView.as_view(),
        name='exchange-list-create'
    ),

    path(
        '<int:pk>/',
        ExchangeRequestDetailView.as_view(),
        name='exchange-detail'
    ),

    path(
        '<int:pk>/respond/',
        ExchangeRequestRespondView.as_view(),
        name='exchange-respond'
    ),
]