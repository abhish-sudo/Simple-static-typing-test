from django.urls import path, include
from . import views
from myapp.views import AboutView

urlpatterns  = [
    path('', views.display, name = "display"),
    # path('', AboutView.as_view())

]