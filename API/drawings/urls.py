from django.urls import path

from .views import PaperDetailView, PaperListCreateView

urlpatterns = [
    path('', PaperListCreateView.as_view(), name='paper-list'),
    path('<uuid:pk>/', PaperDetailView.as_view(), name='paper-detail'),
]
