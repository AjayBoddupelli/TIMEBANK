from django.shortcuts import render

# Create your views here.
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied
from django.db.models import Q

from .models import Skill
from .serializers import SkillSerializer


# List and Create Skills
class SkillListCreateView(generics.ListCreateAPIView):

    serializer_class = SkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):

        queryset = Skill.objects.select_related('user').all()

        # Show own skills when mine=true
        if self.request.query_params.get('mine') == 'true':
            queryset = queryset.filter(user=self.request.user)

        else:
            # Otherwise show skills added by other users
            queryset = queryset.exclude(user=self.request.user)

        # Filter by skill type
        skill_type = self.request.query_params.get('skill_type')

        if skill_type:
            queryset = queryset.filter(skill_type=skill_type.upper())

        # Filter by category
        category = self.request.query_params.get('category')

        if category:
            queryset = queryset.filter(category__iexact=category)

        # Search by skill name or description
        search = self.request.query_params.get('search')

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search)
            )

        return queryset.order_by('-created_at')

    def perform_create(self, serializer):

        serializer.save(user=self.request.user)


# Retrieve, Update and Delete Skills
class SkillDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = SkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):

        return Skill.objects.filter(user=self.request.user)

    def perform_update(self, serializer):

        if serializer.instance.user != self.request.user:
            raise PermissionDenied(
                "You cannot edit another user's skill."
            )

        serializer.save()