from django.utils import timezone
from django.db import transaction

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError, PermissionDenied

from .models import LearningSession
from .serializers import LearningSessionSerializer

from wallet.models import Wallet, WalletTransaction


class LearningSessionListCreateView(generics.ListCreateAPIView):

    serializer_class = LearningSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LearningSession.objects.filter(
            exchange_request__requester=self.request.user
        ) | LearningSession.objects.filter(
            exchange_request__recipient=self.request.user
        )

    def perform_create(self, serializer):

        exchange = serializer.validated_data['exchange_request']

        if exchange.status != 'accepted':
            raise ValidationError(
                "Learning sessions can only be created for accepted exchange requests."
            )

        if self.request.user not in [
            exchange.requester,
            exchange.recipient
        ]:
            raise PermissionDenied(
                "You are not part of this exchange request."
            )

        if LearningSession.objects.filter(
            exchange_request=exchange,
            status='scheduled'
        ).exists():
            raise ValidationError(
                "A scheduled session already exists for this exchange."
            )

        serializer.save()


class LearningSessionDetailView(generics.RetrieveAPIView):

    serializer_class = LearningSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LearningSession.objects.filter(
            exchange_request__requester=self.request.user
        ) | LearningSession.objects.filter(
            exchange_request__recipient=self.request.user
        )


class LearningSessionConfirmView(generics.GenericAPIView):

    serializer_class = LearningSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LearningSession.objects.filter(
            exchange_request__requester=self.request.user
        ) | LearningSession.objects.filter(
            exchange_request__recipient=self.request.user
        )

    @transaction.atomic
    def post(self, request, pk):

        session = self.get_queryset().select_for_update().filter(
            pk=pk
        ).first()

        if not session:
            return Response(
                {"error": "Session not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if session.status != 'scheduled':
            return Response(
                {"error": "This session is not scheduled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        exchange = session.exchange_request

        if request.user == exchange.requester:
            session.requester_confirmed = True

        elif request.user == exchange.recipient:
            session.recipient_confirmed = True

        else:
            raise PermissionDenied(
                "You cannot confirm this session."
            )

        # Transfer credits when both users confirm
        if (
            session.requester_confirmed
            and session.recipient_confirmed
        ):

            learner_wallet, _ = Wallet.objects.select_for_update().get_or_create(
                user=exchange.requester
            )

            teacher_wallet, _ = Wallet.objects.select_for_update().get_or_create(
                user=exchange.recipient
            )

            credits = session.duration_minutes

            # Check learner balance
            if learner_wallet.balance < credits:
                return Response(
                    {
                        "error": "Insufficient time credits.",
                        "required_credits": credits,
                        "available_credits": learner_wallet.balance
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Prevent duplicate transfers
            already_transferred = WalletTransaction.objects.filter(
                learning_session=session,
                transaction_type='SPENT'
            ).exists()

            if not already_transferred:

                # Deduct credits from learner
                learner_wallet.balance -= credits
                learner_wallet.save()

                # Add credits to teacher
                teacher_wallet.balance += credits
                teacher_wallet.save()

                # Record learner transaction
                WalletTransaction.objects.create(
                    wallet=learner_wallet,
                    learning_session=session,
                    transaction_type='SPENT',
                    amount=credits,
                    description=f"Credits spent for session {session.id}"
                )

                # Record teacher transaction
                WalletTransaction.objects.create(
                    wallet=teacher_wallet,
                    learning_session=session,
                    transaction_type='EARNED',
                    amount=credits,
                    description=f"Credits earned for session {session.id}"
                )

            session.status = 'completed'
            session.completed_at = timezone.now()

        session.save()

        return Response(
            LearningSessionSerializer(session).data,
            status=status.HTTP_200_OK
        )