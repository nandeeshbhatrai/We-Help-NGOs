# NGO Platform - Impact Tracking System

A scalable web application for NGOs to submit monthly reports and for admins to view aggregated impact data.

## Features

- **Single Report Submission**: Submit individual monthly reports with validation
- **Bulk CSV Upload**: Upload multiple reports via CSV with async processing and progress tracking
- **Admin Dashboard**: View aggregated statistics for any selected month
- **Idempotency**: Prevents duplicate reports for the same NGO/month combination
- **Error Handling**: Handles partial failures in CSV uploads gracefully
- **Background Processing**: CSV files are processed asynchronously using Celery

## Tech Stack

### Backend
- Django 4.2.7
- Django REST Framework
- Celery (for async task processing)
- Redis (as message broker)
- SQLite (default, can be switched to PostgreSQL)

### Frontend
- React 18
- React Router
- Axios for API calls

## Prerequisites

- Python 3.8+
- Node.js 14+
- Redis (for Celery task queue)

## Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations (creates database tables)
python manage.py migrate

# Create superuser (optional, for admin access)
python manage.py createsuperuser
```

### 2. Start Redis

Make sure Redis is running on your system:

```bash
# On Windows (if installed via WSL or Docker):
# Use Docker: 
docker run -d -p 6379:6379 redis

# On Linux/Mac:
redis-server
```

### 3. Start Celery Worker

In a separate terminal, start the Celery worker:

**Windows:**
```bash
cd backend
# Activate virtual environment first
celery -A ngoplatform worker --loglevel=info --pool=solo
```

**Linux/Mac:**
```bash
cd backend
# Activate virtual environment first
celery -A ngoplatform worker --loglevel=info
```

> **Important:** On Windows, you must use the `--pool=solo` flag because the default prefork pool causes permission errors. The solo pool runs tasks in the same process, which is suitable for development on Windows.

### 4. Start Django Server

In another terminal:

```bash
cd backend
# Activate virtual environment first
python manage.py runserver
```

The backend will be available at `http://localhost:8000`

### 5. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### POST /api/report
Submit a single monthly report.

**Request Body:**
```json
{
  "ngo_id": "NGO001",
  "month": "2024-01",
  "people_helped": 150,
  "events_conducted": 5,
  "funds_utilized": 50000.00
}
```

### POST /api/reports/upload
Upload a CSV file containing multiple reports.

**Request:** Multipart form data with `file` field

**Response:**
```json
{
  "job_id": "uuid-here",
  "status": "pending",
  "total_rows": 0,
  "processed_rows": 0,
  ...
}
```

### GET /api/job-status/{job_id}
Get the status of an upload job.

**Response:**
```json
{
  "job_id": "uuid-here",
  "status": "processing",
  "total_rows": 50,
  "processed_rows": 35,
  "successful_rows": 33,
  "failed_rows": 2,
  ...
}
```

### GET /api/dashboard?month=YYYY-MM
Get aggregated dashboard data for a specific month.

**Response:**
```json
{
  "month": "2024-01",
  "total_ngos_reporting": 25,
  "total_people_helped": 5000,
  "total_events_conducted": 150,
  "total_funds_utilized": 2500000.00
}
```

## CSV Format

For bulk uploads, the CSV file should have the following format:

```csv
ngo_id,month,people_helped,events_conducted,funds_utilized
NGO001,2024-01,150,5,50000.00
NGO002,2024-01,200,8,75000.00
NGO003,2024-01,100,3,30000.00
```

**Requirements:**
- Header row is required
- `ngo_id`: String identifier for the NGO
- `month`: Format YYYY-MM (e.g., 2024-01)
- `people_helped`: Integer (≥ 0)
- `events_conducted`: Integer (≥ 0)
- `funds_utilized`: Decimal number (≥ 0)

## Features Explained

### Idempotency
Reports with the same `ngo_id` and `month` combination will update the existing record instead of creating duplicates. This ensures data consistency even if the same report is submitted multiple times.

### Background Processing
CSV uploads are processed asynchronously using Celery. The frontend polls the job status endpoint to show real-time progress.

### Error Handling
- Invalid rows in CSV are skipped and reported
- Partial failures don't stop the entire upload
- Error messages are collected and displayed to the user

## Development

### Running Tests
```bash
# Backend
cd backend
python manage.py test

# Frontend
cd frontend
npm test
```

### Database
The default database is SQLite. To use PostgreSQL:

1. Update `DATABASES` in `backend/ngoplatform/settings.py`
2. Install PostgreSQL adapter: `pip install psycopg2-binary`
3. Run migrations: `python manage.py migrate`

## Troubleshooting

### Celery not processing tasks
- Ensure Redis is running
- Check that Celery worker is started
- Verify Redis connection in settings

### CORS errors
- Ensure `django-cors-headers` is installed
- Check `CORS_ALLOWED_ORIGINS` in settings.py

### Database errors
- Run migrations: `python manage.py migrate`
- Check database file permissions (for SQLite)


