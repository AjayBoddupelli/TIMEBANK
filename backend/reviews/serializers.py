from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):

    reviewer_username = serializers.CharField(
        source='reviewer.username',
        read_only=True
    )

    reviewee_username = serializers.CharField(
        source='reviewee.username',
        read_only=True
    )

    class Meta:
        model = Review

        fields = [
            'id',
            'learning_session',
            'reviewer',
            'reviewer_username',
            'reviewee',
            'reviewee_username',
            'rating',
            'comment',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'reviewer',
            'reviewee',
            'created_at'
        ]

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )
        return value