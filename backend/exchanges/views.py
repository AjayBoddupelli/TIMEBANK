from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import ExchangeRequest
from .serializers import ExchangeRequestSerializer


class ExchangeRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = ExchangeRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ExchangeRequest.objects.filter(
            requester=self.request.user
        ) | ExchangeRequest.objects.filter(
            recipient=self.request.user
        )

    def perform_create(self, serializer):
        skill = serializer.validated_data['skill']

        if skill.user == self.request.user:
            raise ValidationError("You cannot request your own skill.")

        serializer.save(
            requester=self.request.user,
            recipient=skill.user
        )


class ExchangeRequestDetailView(generics.RetrieveAPIView):
    serializer_class = ExchangeRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ExchangeRequest.objects.filter(
            requester=self.request.user
        ) | ExchangeRequest.objects.filter(
            recipient=self.request.user
        )


class ExchangeRequestRespondView(generics.UpdateAPIView):
    serializer_class = ExchangeRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ExchangeRequest.objects.filter(
            recipient=self.request.user,
            status='pending'
        )

    def update(self, request, *args, **kwargs):
        exchange = self.get_object()
        new_status = request.data.get('status')

        if new_status not in ['accepted', 'rejected']:
            return Response(
                {"error": "Status must be accepted or rejected."},
                status=status.HTTP_400_BAD_REQUEST
            )

        exchange.status = new_status
        exchange.save()

        return Response(
            ExchangeRequestSerializer(exchange).data,
            status=status.HTTP_200_OK
        )