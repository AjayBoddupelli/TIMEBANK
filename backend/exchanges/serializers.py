from rest_framework import serializers
from .models import ExchangeRequest


class ExchangeRequestSerializer(serializers.ModelSerializer):

    requester_username = serializers.CharField(
        source='requester.username',
        read_only=True
    )

    recipient_username = serializers.CharField(
        source='recipient.username',
        read_only=True
    )

    skill_name = serializers.CharField(
        source='skill.name',
        read_only=True
    )

    class Meta:
        model = ExchangeRequest
        fields = [
            'id',
            'requester',
            'requester_username',
            'recipient',
            'recipient_username',
            'skill',
            'skill_name',
            'message',
            'status',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'requester',
            'recipient',
            'status',
            'created_at',
            'updated_at'
        ]