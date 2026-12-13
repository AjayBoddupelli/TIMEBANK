from rest_framework import serializers
from .models import Skill


class SkillSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Skill

        fields = [
            'id',
            'user',
            'username',
            'name',
            'description',
            'category',
            'skill_type',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'user',
            'created_at'
        ]