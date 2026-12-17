from rest_framework import generics

from .models import Book, Paper
from .serializers import BookSerializer, PaperSerializer


class PaperListCreateView(generics.ListCreateAPIView):
    queryset = Paper.objects.all()
    serializer_class = PaperSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        book = self.request.query_params.get('book')
        if book:
            queryset = queryset.filter(book_id=book)
        return queryset


class PaperDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Paper.objects.all()
    serializer_class = PaperSerializer


class BookListCreateView(generics.ListCreateAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer


class BookDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
