from django.db import models
from exchanges.models import ExchangeRequest


class LearningSession(models.Model):

    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    exchange_request = models.ForeignKey(
        ExchangeRequest,
        on_delete=models.CASCADE,
        related_name='learning_sessions'
    )

    scheduled_at = models.DateTimeField()

    duration_minutes = models.PositiveIntegerField(default=60)

    meeting_link = models.URLField(blank=True, null=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='scheduled'
    )

    requester_confirmed = models.BooleanField(default=False)

    recipient_confirmed = models.BooleanField(default=False)

    completed_at = models.DateTimeField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Session {self.id} - {self.exchange_request}"