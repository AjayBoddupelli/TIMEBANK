from django.db import models
from django.conf import settings


class Review(models.Model):

    learning_session = models.ForeignKey(
        'learning_sessions.LearningSession',
        on_delete=models.CASCADE,
        related_name='reviews'
    )

    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='given_reviews'
    )

    reviewee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_reviews'
    )

    rating = models.PositiveSmallIntegerField()

    comment = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('learning_session', 'reviewer')

    def __str__(self):
        return f"{self.reviewer} reviewed {self.reviewee} - {self.rating}/5"