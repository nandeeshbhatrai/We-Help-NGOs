from django.urls import path
from . import views

urlpatterns = [
    path('report', views.submit_report, name='submit_report'),
    path('reports/upload', views.upload_reports, name='upload_reports'),
    path('job-status/<str:job_id>', views.job_status, name='job_status'),
    path('admin/login', views.admin_login, name='admin_login'),
    path('admin/logout', views.admin_logout, name='admin_logout'),
    path('admin/check-auth', views.check_auth, name='check_auth'),
    path('dashboard', views.dashboard, name='dashboard'),
]

