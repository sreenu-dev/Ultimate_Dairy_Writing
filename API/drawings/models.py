import uuid

from django.db import models


class Book(models.Model):
    class BookType(models.TextChoices):
        STANDARD = 'standard', 'Standard'
        DIARY = 'diary', 'Dairy'

    book_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    book_type = models.CharField(
        max_length=20,
        choices=BookType.choices,
        default=BookType.STANDARD,
    )
    diary_year = models.PositiveSmallIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'book'
        ordering = ['-updated_at']
        managed = True

    def __str__(self):
        return self.title


class Paper(models.Model):
    paper_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    book = models.ForeignKey(
        Book,
        on_delete=models.SET_NULL,
        related_name='papers',
        null=True,
        blank=True,
    )
    title = models.CharField(max_length=255, blank=True)
    konva_json = models.JSONField(default=dict)
    thumbnail_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'paper'
        ordering = ['-updated_at']
        managed = True

    def __str__(self):
        return self.title or str(self.paper_id)
