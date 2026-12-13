from django.contrib import admin
from .models import Skill


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'user',
        'name',
        'category',
        'skill_type',
        'created_at'
    )

    list_filter = (
        'category',
        'skill_type',
        'created_at'
    )

    search_fields = (
        'name',
        'description',
        'user__username'
    )