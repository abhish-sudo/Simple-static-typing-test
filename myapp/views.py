from django.shortcuts import render
from django.http import HttpResponse
from django.views.generic import TemplateView

# Create your views here.
def display(request):
    return render(request, "about.html")

class AboutView(TemplateView):
    template_name = "about.html"
