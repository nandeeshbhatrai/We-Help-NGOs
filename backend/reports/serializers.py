from rest_framework import serializers
from .models import Report, UploadJob


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ['id', 'ngo_id', 'month', 'people_helped', 'events_conducted', 'funds_utilized', 'created_at']
        read_only_fields = ['id', 'created_at']


class UploadJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = UploadJob
        fields = ['job_id', 'status', 'total_rows', 'processed_rows', 'successful_rows', 'failed_rows', 'error_message', 'created_at', 'updated_at']
        read_only_fields = ['job_id', 'status', 'total_rows', 'processed_rows', 'successful_rows', 'failed_rows', 'error_message', 'created_at', 'updated_at']


class DashboardSerializer(serializers.Serializer):
    month = serializers.CharField()
    total_ngos_reporting = serializers.IntegerField()
    total_people_helped = serializers.IntegerField()
    total_events_conducted = serializers.IntegerField()
    total_funds_utilized = serializers.DecimalField(max_digits=15, decimal_places=2)

