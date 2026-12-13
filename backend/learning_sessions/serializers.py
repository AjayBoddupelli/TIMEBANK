from rest_framework import serializers
from .models import LearningSession


class LearningSessionSerializer(serializers.ModelSerializer):

    requester_username = serializers.CharField(
        source='exchange_request.requester.username',
        read_only=True
    )

    recipient_username = serializers.CharField(
        source='exchange_request.recipient.username',
        read_only=True
    )

    skill_name = serializers.CharField(
        source='exchange_request.skill.name',
        read_only=True
    )

    class Meta:
        model = LearningSession

        fields = [
            'id',
            'exchange_request',
            'requester_username',
            'recipient_username',
            'skill_name',
            'scheduled_at',
            'duration_minutes',
            'meeting_link',
            'status',
            'requester_confirmed',
            'recipient_confirmed',
            'completed_at',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'status',
            'requester_confirmed',
            'recipient_confirmed',
            'completed_at',
            'created_at',
            'updated_at'
        ]
        