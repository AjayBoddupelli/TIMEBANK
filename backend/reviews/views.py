from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError

from .models import Review
from .serializers import ReviewSerializer


class ReviewListCreateView(generics.ListCreateAPIView):

    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Review.objects.filter(
            reviewee=self.request.user
        ).select_related('reviewer', 'reviewee')

    def perform_create(self, serializer):

        session = serializer.validated_data['learning_session']

        if session.status != 'completed':
            raise ValidationError(
                "You can review only completed learning sessions."
            )

        exchange = session.exchange_request

        if self.request.user == exchange.requester:
            reviewee = exchange.recipient

        elif self.request.user == exchange.recipient:
            reviewee = exchange.requester

        else:
            raise ValidationError(
                "You are not part of this learning session."
            )

        if Review.objects.filter(
            learning_session=session,
            reviewer=self.request.user
        ).exists():
            raise ValidationError(
                "You have already reviewed this session."
            )

        serializer.save(
            reviewer=self.request.user,
            reviewee=reviewee
        )