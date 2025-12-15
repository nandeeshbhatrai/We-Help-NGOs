"""
Celery tasks for async CSV processing.
"""
import csv
import io
from celery import shared_task
from django.db import transaction
from django.utils import timezone
from .models import Report, UploadJob


@shared_task(bind=True, max_retries=3)
def process_csv_upload(self, job_id, file_content):
    """
    Process CSV file asynchronously.
    
    Args:
        job_id: Unique identifier for the upload job
        file_content: CSV file content as string
    """
    job = UploadJob.objects.get(job_id=job_id)
    
    try:
        job.status = 'processing'
        job.save()
        
        # Parse CSV content
        csv_file = io.StringIO(file_content)
        reader = csv.DictReader(csv_file)
        
        rows = list(reader)
        job.total_rows = len(rows)
        job.save()
        
        successful = 0
        failed = 0
        errors = []
        
        # Process each row
        for idx, row in enumerate(rows):
            try:
                # Validate required fields
                required_fields = ['ngo_id', 'month', 'people_helped', 'events_conducted', 'funds_utilized']
                if not all(field in row for field in required_fields):
                    raise ValueError(f"Missing required fields in row {idx + 1}")
                
                # Validate and convert data
                ngo_id = row['ngo_id'].strip()
                month = row['month'].strip()
                people_helped = int(row['people_helped'])
                events_conducted = int(row['events_conducted'])
                funds_utilized = float(row['funds_utilized'])
                
                # Validate month format (YYYY-MM)
                if len(month) != 7 or month[4] != '-':
                    raise ValueError(f"Invalid month format in row {idx + 1}. Expected YYYY-MM")
                
                # Validate non-negative values
                if people_helped < 0 or events_conducted < 0 or funds_utilized < 0:
                    raise ValueError(f"Negative values not allowed in row {idx + 1}")
                
                # Create or update report (idempotency handled by unique constraint)
                with transaction.atomic():
                    report, created = Report.objects.update_or_create(
                        ngo_id=ngo_id,
                        month=month,
                        defaults={
                            'people_helped': people_helped,
                            'events_conducted': events_conducted,
                            'funds_utilized': funds_utilized,
                        }
                    )
                    successful += 1
                    
            except Exception as e:
                failed += 1
                error_msg = f"Row {idx + 1}: {str(e)}"
                errors.append(error_msg)
            
            # Update progress
            job.processed_rows = idx + 1
            job.successful_rows = successful
            job.failed_rows = failed
            job.save()
        
        # Update final status
        if failed == 0:
            job.status = 'completed'
        else:
            job.status = 'completed'  # Completed with some failures
            job.error_message = f"Processed with {failed} errors:\n" + "\n".join(errors[:10])  # Limit error messages
        job.save()
        
    except Exception as e:
        job.status = 'failed'
        job.error_message = str(e)
        job.save()
        raise

