# Deployment Guide

Complete guide for deploying the LLM Metrics Performance Analytics application using Docker containers.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Detailed Deployment Steps](#detailed-deployment-steps)
- [Troubleshooting](#troubleshooting)
- [Managing the Application](#managing-the-application)
- [Monitoring](#monitoring)
- [Backup and Recovery](#backup-and-recovery)

## Prerequisites

### Required Software
- Docker Desktop or OrbStack (for macOS)
- Docker Compose V2
- Git (for cloning the repository)

### System Requirements
- macOS, Linux, or Windows with WSL2
- Minimum 2GB RAM available
- 5GB free disk space

### Port Requirements
The following ports must be available:
- `3000` - Frontend application
- `3001` - Backend API
- `5433` - PostgreSQL database

## Quick Start

For users with Docker already installed:

```bash
# Clone the repository
git clone <repository-url>
cd ATL-days

# Start all services
docker compose up -d

# Run database migrations
docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backend/migrations/001_initial_schema.sql

# Verify services are running
docker compose ps

# Access the application
open http://localhost:3000
```

## Detailed Deployment Steps

### Step 1: Environment Setup

1. **Install Docker**
   - macOS: Install [OrbStack](https://orbstack.dev/) or [Docker Desktop](https://www.docker.com/products/docker-desktop)
   - Linux: Follow [Docker Engine installation](https://docs.docker.com/engine/install/)
   - Windows: Install [Docker Desktop with WSL2](https://docs.docker.com/desktop/windows/install/)

2. **Verify Docker Installation**
   ```bash
   docker --version
   docker compose version
   ```

### Step 2: Clone and Configure

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd ATL-days
   ```

2. **Review Configuration**
   - Check `docker-compose.yml` for service configuration
   - Review environment variables (no changes needed for local development)

### Step 3: Build and Deploy

1. **Stop Any Existing Containers**
   ```bash
   docker compose down -v
   ```

2. **Build All Containers**
   ```bash
   docker compose build --no-cache
   ```
   
   This will:
   - Build the backend Node.js application
   - Build the frontend React application
   - Pull the PostgreSQL image

3. **Start All Services**
   ```bash
   docker compose up -d
   ```
   
   Services will start in this order:
   - PostgreSQL database (with health check)
   - Backend API (waits for database)
   - Frontend (waits for backend)

4. **Run Database Migrations**
   ```bash
   docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backend/migrations/001_initial_schema.sql
   ```

### Step 4: Verify Deployment

1. **Check Service Status**
   ```bash
   docker compose ps
   ```
   
   All services should show status as "Up" and "healthy"

2. **Check Service Logs**
   ```bash
   # All services
   docker compose logs
   
   # Specific service
   docker compose logs backend
   docker compose logs frontend
   docker compose logs postgres
   ```

3. **Test Endpoints**
   ```bash
   # Backend health check
   curl http://localhost:3001/health
   
   # API endpoint
   curl http://localhost:3001/api/conversations
   
   # Pricing data
   curl http://localhost:3001/api/pricing/models
   ```

4. **Access Frontend**
   - Open browser to http://localhost:3000
   - Verify all pages load: Dashboard, Conversations, Analytics, Settings

### Step 5: Verify Database

1. **Connect to Database**
   ```bash
   docker exec -it llm-metrics-db psql -U postgres -d llm_metrics
   ```

2. **Check Tables**
   ```sql
   \dt
   ```
   
   Should show: conversations, messages, model_pricing, users

3. **Verify Pricing Data**
   ```sql
   SELECT * FROM model_pricing;
   ```

## Troubleshooting

### Docker Path Issues (macOS with OrbStack)

If you encounter "docker: command not found" errors:

```bash
# Use full path to docker
export PATH="/usr/local/bin:/Applications/OrbStack.app/Contents/MacOS/xbin:$PATH"
/usr/local/bin/docker compose up -d
```

### Credential Helper Issues

If you see credential helper errors during build:

```bash
# Temporarily add OrbStack bin to PATH
export PATH="/Applications/OrbStack.app/Contents/MacOS/xbin:$PATH"
docker compose build --no-cache
```

### Port Already in Use

If ports are already in use:

```bash
# Find process using port
lsof -i :3000
lsof -i :3001
lsof -i :5433

# Kill process or change ports in docker-compose.yml
```

### Container Won't Start

1. **Check logs**
   ```bash
   docker compose logs <service-name>
   ```

2. **Restart specific service**
   ```bash
   docker compose restart <service-name>
   ```

3. **Rebuild specific service**
   ```bash
   docker compose build --no-cache <service-name>
   docker compose up -d <service-name>
   ```

### Database Connection Issues

1. **Verify database is running**
   ```bash
   docker compose ps postgres
   ```

2. **Check database logs**
   ```bash
   docker compose logs postgres
   ```

3. **Test connection**
   ```bash
   docker exec llm-metrics-db pg_isready -U postgres
   ```

### Frontend Not Loading

1. **Check nginx logs**
   ```bash
   docker compose logs frontend
   ```

2. **Verify build artifacts**
   ```bash
   docker exec llm-metrics-frontend ls -la /usr/share/nginx/html
   ```

3. **Check API connectivity from frontend**
   ```bash
   docker exec llm-metrics-frontend wget -qO- http://llm-metrics-api:3001/health
   ```

## Managing the Application

### Starting and Stopping

```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# Stop and remove volumes (WARNING: deletes data)
docker compose down -v

# Restart all services
docker compose restart

# Restart specific service
docker compose restart backend
```

### Viewing Logs

```bash
# Follow all logs
docker compose logs -f

# Follow specific service
docker compose logs -f backend

# Last 100 lines
docker compose logs --tail=100

# Since specific time
docker compose logs --since 2024-01-01T00:00:00
```

### Updating the Application

```bash
# Pull latest code
git pull

# Rebuild and restart
docker compose down
docker compose build --no-cache
docker compose up -d

# Run any new migrations
docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backend/migrations/<new-migration>.sql
```

### Scaling Services

```bash
# Scale backend (if needed for load)
docker compose up -d --scale backend=3
```

## Monitoring

### Health Checks

All services have built-in health checks:

```bash
# Check health status
docker compose ps

# Detailed health check
docker inspect llm-metrics-api --format='{{.State.Health.Status}}'
docker inspect llm-metrics-frontend --format='{{.State.Health.Status}}'
docker inspect llm-metrics-db --format='{{.State.Health.Status}}'
```

### Resource Usage

```bash
# View resource usage
docker stats

# Specific container
docker stats llm-metrics-api
```

### Database Monitoring

```bash
# Connect to database
docker exec -it llm-metrics-db psql -U postgres -d llm_metrics

# Check active connections
SELECT count(*) FROM pg_stat_activity;

# Check database size
SELECT pg_size_pretty(pg_database_size('llm_metrics'));

# Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Backup and Recovery

### Database Backup

```bash
# Create backup
docker exec llm-metrics-db pg_dump -U postgres llm_metrics > backup_$(date +%Y%m%d_%H%M%S).sql

# Compressed backup
docker exec llm-metrics-db pg_dump -U postgres llm_metrics | gzip > backup_$(date +%Y%m%d_%H%M%S).sql.gz
```

### Database Restore

```bash
# From SQL file
docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backup.sql

# From compressed file
gunzip -c backup.sql.gz | docker exec -i llm-metrics-db psql -U postgres -d llm_metrics
```

### Volume Backup

```bash
# Backup volume data
docker run --rm \
  -v atl-days_postgres_data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/postgres_volume_backup.tar.gz -C /data .

# Restore volume data
docker run --rm \
  -v atl-days_postgres_data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/postgres_volume_backup.tar.gz -C /data
```

## Production Considerations

### Security

1. **Change default passwords**
   - Update PostgreSQL password in docker-compose.yml
   - Use environment variables for sensitive data

2. **Enable SSL/TLS**
   - Configure nginx with SSL certificates
   - Use HTTPS for all connections

3. **Network Security**
   - Use Docker networks for service isolation
   - Implement firewall rules
   - Restrict database access

### Performance

1. **Resource Limits**
   ```yaml
   # Add to docker-compose.yml
   deploy:
     resources:
       limits:
         cpus: '1'
         memory: 1G
       reservations:
         cpus: '0.5'
         memory: 512M
   ```

2. **Database Optimization**
   - Configure PostgreSQL for production workload
   - Set up connection pooling
   - Regular VACUUM and ANALYZE

3. **Caching**
   - Implement Redis for caching
   - Configure nginx caching
   - Use CDN for static assets

### Monitoring and Logging

1. **Centralized Logging**
   - Configure log aggregation (ELK, Splunk)
   - Set up log rotation
   - Monitor error rates

2. **Metrics Collection**
   - Implement Prometheus metrics
   - Set up Grafana dashboards
   - Configure alerts

3. **Uptime Monitoring**
   - External health check monitoring
   - Alert on service failures
   - Track SLA metrics

## Support

For issues or questions:
- Check the [CHANGELOG.md](CHANGELOG.md) for recent changes
- Review [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues
- Open an issue in the repository

## License

See [LICENSE](LICENSE) file for details.