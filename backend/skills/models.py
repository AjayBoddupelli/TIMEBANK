from django.db import models
from django.conf import settings


class Skill(models.Model):

    CATEGORY_CHOICES = [
        ('Programming', 'Programming'),
        ('Design', 'Design'),
        ('Communication', 'Communication'),
        ('Marketing', 'Marketing'),
        ('Education', 'Education'),
        ('Other', 'Other'),
    ]

    SKILL_TYPE_CHOICES = [
        ('TEACH', 'Teach'),
        ('LEARN', 'Learn'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='skills'
    )

    name = models.CharField(max_length=100)

    description = models.TextField()

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES
    )

    skill_type = models.CharField(
    max_length=10,
    choices=SKILL_TYPE_CHOICES,
    default='TEACH'
)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.user}"