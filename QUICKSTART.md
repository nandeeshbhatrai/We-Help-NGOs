# Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- Python 3.8+ installed
- Node.js 14+ installed
- Redis installed and running

## Step-by-Step Setup

### 1. Start Redis

**Windows (using Docker):**
```bash
docker run -d -p 6379:6379 redis
```

**Linux/Mac:**
```bash
redis-server
```

### 2. Backend Setup (Terminal 1)

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

> **Important:** Make sure to run `python manage.py migrate` before starting the server to create the database tables!

### 3. Celery Worker (Terminal 2)

**Windows:**
```bash
cd backend
# Activate venv first (same as above)
celery -A ngoplatform worker --loglevel=info --pool=solo
```

**Linux/Mac:**
```bash
cd backend
# Activate venv first (same as above)
celery -A ngoplatform worker --loglevel=info
```

> **Note:** On Windows, you must use `--pool=solo` because the default prefork pool doesn't work on Windows.

### 4. Frontend Setup (Terminal 3)

```bash
cd frontend
npm install
npm start
```

## Testing the Application

1. **Submit a Single Report:**
   - Navigate to http://localhost:3000
   - Fill in the form and submit

2. **Bulk Upload:**
   - Navigate to http://localhost:3000/upload
   - Use the provided `sample_reports.csv` file
   - Watch the progress bar update in real-time

3. **View Dashboard:**
   - Navigate to http://localhost:3000/dashboard
   - Select a month to view aggregated statistics

## Troubleshooting

- **Celery PermissionError on Windows?** Use `--pool=solo` flag: `celery -A ngoplatform worker --loglevel=info --pool=solo`
- **Celery not working?** Make sure Redis is running
- **CORS errors?** Check that backend is running on port 8000
- **Database errors?** Run `python manage.py migrate` again

