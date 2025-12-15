from django.contrib import admin
from .models import Report, UploadJob


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['ngo_id', 'month', 'people_helped', 'events_conducted', 'funds_utilized', 'created_at']
    list_filter = ['month', 'created_at']
    search_fields = ['ngo_id']


@admin.register(UploadJob)
class UploadJobAdmin(admin.ModelAdmin):
    list_display = ['job_id', 'status', 'total_rows', 'processed_rows', 'successful_rows', 'failed_rows', 'created_at']
    list_filter = ['status', 'created_at']
    readonly_fields = ['job_id', 'created_at', 'updated_at']

