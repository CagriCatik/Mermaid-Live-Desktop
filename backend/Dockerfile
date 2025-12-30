FROM python:3.10-slim

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install jinja2

COPY . .

# Expose port
EXPOSE 8000

# Start server
# Use host 0.0.0.0 to be accessible outside container
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
