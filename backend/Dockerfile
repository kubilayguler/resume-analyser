# Backend Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies with timeout and retries
RUN pip install --upgrade pip && \
    pip install --default-timeout=1000 --verbose -r requirements.txt

# Copy the rest of the application
COPY . .

# Create uploads directory if needed
RUN mkdir -p uploads

# Expose the port the app runs on
EXPOSE 5000

# Set environment variables
ENV FLASK_APP=app.py
ENV PYTHONUNBUFFERED=1

# Run the application with gunicorn for production
CMD ["python", "-m", "flask", "run", "--host=0.0.0.0", "--port=5000"]
