# Docker Deployment Guide

Complete guide for deploying the LLM Metrics Application using Docker containers locally.

## Prerequisites

- Docker Desktop 20.10+ or Docker Engine 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum
- 10GB free disk space

## Quick Start

### 1. Start All Services

```bash
# Build and start all containers
docker-compose up -d

# View logs
docker-compose logs -f
```

### 2. Run Database Migrations

```bash
# Wait for database (10 seconds)
sleep 10

# Run migrations
docker-compose exec backend node dist/migrations/run.js
```

### 3. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Database**: localhost:5432

### 4. Verify

```bash
# Check services
docker-compose ps

# Test backend
curl http://localhost:3001/health

# Test frontend
curl http://localhost:3000/health
```

## Container Services

### PostgreSQL Database
- Port: 5432
- User: postgres
- Password: postgres
- Database: llm_metrics

### Backend API
- Port: 3001
- Built from: ./backend/Dockerfile
- Health check: /health

### Frontend
- Port: 3000
- Built from: ./frontend/Dockerfile
- Server: Nginx

## Common Commands

### Start/Stop

```bash
# Start
docker-compose up -d

# Stop
docker-compose stop

# Stop and remove
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100
```

### Rebuild

```bash
# Rebuild all
docker-compose build

# Rebuild specific
docker-compose build backend

# Rebuild without cache
docker-compose build --no-cache

# Rebuild and restart
docker-compose up -d --build
```

## Database Management

### Access Database

```bash
docker-compose exec postgres psql -U postgres -d llm_metrics
```

### Backup

```bash
docker-compose exec postgres pg_dump -U postgres llm_metrics > backup.sql
```

### Restore

```bash
docker-compose exec -T postgres psql -U postgres llm_metrics < backup.sql
```

### Reset

```bash
docker-compose down -v
docker-compose up -d
sleep 10
docker-compose exec backend node dist/migrations/run.js
```

## Troubleshooting

### Port Already in Use

```bash
# Find process
lsof -i :3000

# Kill or change port in docker-compose.yml
```

### Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Restart
docker-compose restart backend

# Rebuild
docker-compose up -d --build backend
```

### Database Connection Failed

```bash
# Check status
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Verify env vars
docker-compose exec backend env | grep DB_
```

## Monitoring

### Container Stats

```bash
# Real-time stats
docker stats

# Specific container
docker stats llm-metrics-api
```

### Health Checks

```bash
# Backend
curl http://localhost:3001/health

# Frontend
curl http://localhost:3000/health

# Database
docker-compose exec postgres pg_isready -U postgres
```

## Updates

### Update Application

```bash
git pull origin main
docker-compose down
docker-compose build --no-cache
docker-compose up -d
docker-compose exec backend node dist/migrations/run.js
```

### Clean Up

```bash
# Remove stopped containers
docker-compose rm

# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Complete cleanup
docker system prune -a --volumes
```

## Production Configuration

### Security

Create `.env` file:

```env
POSTGRES_USER=secure_user
POSTGRES_PASSWORD=secure_password
DATABASE_URL=postgresql://secure_user:secure_password@postgres:5432/llm_metrics
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
```

### Resource Limits

Add to `docker-compose.yml`:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 512M
```

## Best Practices

1. Use volumes for data persistence
2. Set resource limits
3. Use health checks
4. Keep images updated
5. Never commit .env files
6. Monitor logs regularly
7. Backup database
8. Test updates in staging

## Production Checklist

- [ ] Change default passwords
- [ ] Set resource limits
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Use HTTPS
- [ ] Enable security scanning

---

**Success!** Your application is running in Docker. For cloud deployment, see [`DEPLOYMENT.md`](DEPLOYMENT.md).