from datetime import date, timedelta

from rest_framework import serializers

from .models import Book, Paper


class PaperSerializer(serializers.ModelSerializer):
    class Meta:
        model = Paper
        fields = [
            'paper_id',
            'book',
            'title',
            'konva_json',
            'thumbnail_url',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['paper_id', 'created_at', 'updated_at']


class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = [
            'book_id',
            'title',
            'book_type',
            'diary_year',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['book_id', 'created_at', 'updated_at']

    def validate(self, attrs):
        book_type = attrs.get('book_type', getattr(self.instance, 'book_type', Book.BookType.STANDARD))
        diary_year = attrs.get('diary_year', getattr(self.instance, 'diary_year', None))
        if book_type == Book.BookType.DIARY:
            if not diary_year:
                raise serializers.ValidationError({'diary_year': 'A year is required for a dairy book.'})
            if diary_year < 1 or diary_year > 9998:
                raise serializers.ValidationError({'diary_year': 'Enter a valid year.'})
        return attrs

    def create(self, validated_data):
        book = Book.objects.create(**validated_data)
        if book.book_type == Book.BookType.DIARY:
            year = book.diary_year
            current = date(year, 1, 1)
            end = date(year + 1, 1, 1)
            papers = []
            while current < end:
                day_name = current.strftime('%A')
                papers.append(Paper(
                    book=book,
                    title=current.isoformat(),
                    konva_json={
                        'date': current.isoformat(),
                        'day': day_name,
                        'weather': '',
                        'mood': '',
                        'notes': '',
                    },
                ))
                current += timedelta(days=1)
            Paper.objects.bulk_create(papers)
        return book
