from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Sum
from django.utils import timezone
from .models import Report, UploadJob
from .serializers import ReportSerializer, UploadJobSerializer, DashboardSerializer
from .tasks import process_csv_upload
from .auth_utils import validate_credentials, create_session, validate_token, revoke_token
import uuid


@api_view(['POST'])
def submit_report(request):
    """Submit a single monthly report."""
    serializer = ReportSerializer(data=request.data)
    
    if serializer.is_valid():
        # Check for idempotency - if report exists, update it
        ngo_id = serializer.validated_data['ngo_id']
        month = serializer.validated_data['month']
        
        report, created = Report.objects.update_or_create(
            ngo_id=ngo_id,
            month=month,
            defaults={
                'people_helped': serializer.validated_data['people_helped'],
                'events_conducted': serializer.validated_data['events_conducted'],
                'funds_utilized': serializer.validated_data['funds_utilized'],
            }
        )
        
        response_serializer = ReportSerializer(report)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def upload_reports(request):
    """Upload CSV file containing multiple reports (processed asynchronously)."""
    if 'file' not in request.FILES:
        return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
    
    file = request.FILES['file']
    
    # Validate file extension
    if not file.name.endswith('.csv'):
        return Response({'error': 'File must be a CSV'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Read file content
    try:
        file_content = file.read().decode('utf-8')
    except UnicodeDecodeError:
        return Response({'error': 'File must be UTF-8 encoded'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Create job record
    job_id = str(uuid.uuid4())
    job = UploadJob.objects.create(
        job_id=job_id,
        status='pending',
        total_rows=0
    )
    
    # Start async processing
    process_csv_upload.delay(job_id, file_content)
    
    serializer = UploadJobSerializer(job)
    return Response(serializer.data, status=status.HTTP_202_ACCEPTED)


@api_view(['GET'])
def job_status(request, job_id):
    """Get the status of an upload job."""
    try:
        job = UploadJob.objects.get(job_id=job_id)
        serializer = UploadJobSerializer(job)
        return Response(serializer.data)
    except UploadJob.DoesNotExist:
        return Response({'error': 'Job not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def admin_login(request):
    """Admin login endpoint."""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    if validate_credentials(username, password):
        token = create_session(username)
        return Response({
            'success': True,
            'token': token,
            'message': 'Login successful'
        }, status=status.HTTP_200_OK)
    else:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
def admin_logout(request):
    """Admin logout endpoint."""
    token = request.headers.get('Authorization')
    if token:
        # Remove 'Bearer ' prefix if present
        token = token.replace('Bearer ', '')
        revoke_token(token)
    
    return Response({'success': True, 'message': 'Logout successful'}, status=status.HTTP_200_OK)


@api_view(['GET'])
def check_auth(request):
    """Check if user is authenticated."""
    token = request.headers.get('Authorization')
    if token:
        token = token.replace('Bearer ', '')
        if validate_token(token):
            return Response({'authenticated': True}, status=status.HTTP_200_OK)
    
    return Response({'authenticated': False}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
def dashboard(request):
    """Get aggregated dashboard data for a specific month or date range."""
    # Check authentication
    token = request.headers.get('Authorization')
    if not token:
        return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
    
    token = token.replace('Bearer ', '')
    if not validate_token(token):
        return Response({'error': 'Invalid or expired token'}, status=status.HTTP_401_UNAUTHORIZED)
    
    month = request.query_params.get('month')
    start_month = request.query_params.get('start_month')
    end_month = request.query_params.get('end_month')
    
    # If single month is provided, use it
    if month:
        # Validate month format
        if len(month) != 7 or month[4] != '-':
            return Response({'error': 'Invalid month format. Use YYYY-MM'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Aggregate data for the month
        reports = Report.objects.filter(month=month)
        period_label = month
        
    # If date range is provided, use it
    elif start_month and end_month:
        # Validate month formats
        if len(start_month) != 7 or start_month[4] != '-' or len(end_month) != 7 or end_month[4] != '-':
            return Response({'error': 'Invalid month format. Use YYYY-MM'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate that start_month <= end_month
        if start_month > end_month:
            return Response({'error': 'start_month must be less than or equal to end_month'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Filter reports within the date range
        reports = Report.objects.filter(month__gte=start_month, month__lte=end_month)
        period_label = f"{start_month} to {end_month}"
        
    # Default to current month if nothing provided
    else:
        month = timezone.now().strftime('%Y-%m')
        reports = Report.objects.filter(month=month)
        period_label = month
    
    # Aggregate data
    total_ngos_reporting = reports.values('ngo_id').distinct().count()
    total_people_helped = reports.aggregate(total=Sum('people_helped'))['total'] or 0
    total_events_conducted = reports.aggregate(total=Sum('events_conducted'))['total'] or 0
    total_funds_utilized = reports.aggregate(total=Sum('funds_utilized'))['total'] or 0
    
    data = {
        'month': period_label,
        'total_ngos_reporting': total_ngos_reporting,
        'total_people_helped': int(total_people_helped),
        'total_events_conducted': int(total_events_conducted),
        'total_funds_utilized': float(total_funds_utilized),
    }
    
    serializer = DashboardSerializer(data)
    return Response(serializer.data)

