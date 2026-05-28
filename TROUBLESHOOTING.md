# Troubleshooting Guide

Common issues and solutions for the LLM Metrics Performance Analytics application.

## Table of Contents
- [Docker Issues](#docker-issues)
- [Database Issues](#database-issues)
- [Backend API Issues](#backend-api-issues)
- [Frontend Issues](#frontend-issues)
- [Network Issues](#network-issues)
- [Performance Issues](#performance-issues)

## Docker Issues

### Docker Command Not Found (macOS with OrbStack)

**Symptom**: `docker: command not found` or `docker-compose: command not found`

**Solution**:
```bash
# Add OrbStack to PATH
export PATH="/usr/local/bin:/Applications/OrbStack.app/Contents/MacOS/xbin:$PATH"

# Or use full path
/usr/local/bin/docker compose up -d
```

**Permanent Fix**:
Add to your `~/.zshrc` or `~/.bash_profile`:
```bash
export PATH="/usr/local/bin:/Applications/OrbStack.app/Contents/MacOS/xbin:$PATH"
```

### Docker Credential Helper Error

**Symptom**: `error getting credentials - err: exec: "docker-credential-osxkeychain": executable file not found in $PATH`

**Solution**:
```bash
# Add credential helper to PATH
export PATH="/Applications/OrbStack.app/Contents/MacOS/xbin:$PATH"

# Then rebuild
docker compose build --no-cache
```

### Port Already in Use

**Symptom**: `Error starting userland proxy: listen tcp4 0.0.0.0:3000: bind: address already in use`

**Solution**:
```bash
# Find process using the port
lsof -i :3000
lsof -i :3001
lsof -i :5433

# Kill the process
kill -9 <PID>

# Or change port in docker-compose.yml
ports:
  - "3002:3000"  # Use different host port
```

### Container Keeps Restarting

**Symptom**: Container status shows "Restarting" continuously

**Solution**:
```bash
# Check logs for errors
docker compose logs <service-name>

# Common causes:
# 1. Application crash - check application logs
# 2. Health check failing - verify health check endpoint
# 3. Missing dependencies - rebuild container

# Rebuild specific service
docker compose build --no-cache <service-name>
docker compose up -d <service-name>
```

### Out of Disk Space

**Symptom**: `no space left on device`

**Solution**:
```bash
# Remove unused containers, images, and volumes
docker system prune -a --volumes

# Check disk usage
docker system df

# Remove specific unused images
docker image prune -a

# Remove unused volumes
docker volume prune
```

## Database Issues

### Database Connection Failed

**Symptom**: Backend logs show `Failed to connect to database`

**Solution**:
```bash
# 1. Verify database is running
docker compose ps postgres

# 2. Check database logs
docker compose logs postgres

# 3. Test connection
docker exec llm-metrics-db pg_isready -U postgres

# 4. Verify environment variables
docker compose config | grep -A 5 postgres

# 5. Restart database
docker compose restart postgres
```

### Migrations Not Applied

**Symptom**: Tables don't exist, API returns errors about missing tables

**Solution**:
```bash
# Run migrations manually
docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backend/migrations/001_initial_schema.sql

# Verify tables exist
docker exec llm-metrics-db psql -U postgres -d llm_metrics -c "\dt"

# Check migration status
docker exec llm-metrics-db psql -U postgres -d llm_metrics -c "SELECT * FROM model_pricing;"
```

### Database Performance Issues

**Symptom**: Slow queries, high CPU usage

**Solution**:
```bash
# Connect to database
docker exec -it llm-metrics-db psql -U postgres -d llm_metrics

# Check active queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query 
FROM pg_stat_activity 
WHERE state = 'active' 
ORDER BY duration DESC;

# Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

# Run VACUUM ANALYZE
VACUUM ANALYZE;
```

### Database Won't Start

**Symptom**: PostgreSQL container exits immediately

**Solution**:
```bash
# Check logs for specific error
docker compose logs postgres

# Common issues:
# 1. Corrupted data - remove volume and restart
docker compose down -v
docker compose up -d

# 2. Permission issues
docker exec llm-metrics-db ls -la /var/lib/postgresql/data

# 3. Port conflict
lsof -i :5433
```

## Backend API Issues

### API Returns 404 for All Routes

**Symptom**: All API calls return 404 Not Found

**Solution**:
```bash
# 1. Check if backend is running
docker compose ps backend

# 2. Check backend logs
docker compose logs backend

# 3. Verify routes are registered
docker compose logs backend | grep "Server running"

# 4. Test health endpoint
curl http://localhost:3001/health

# 5. Rebuild backend
docker compose build --no-cache backend
docker compose up -d backend
```

### API Returns 500 Internal Server Error

**Symptom**: API calls return 500 errors

**Solution**:
```bash
# Check backend logs for stack trace
docker compose logs backend --tail=100

# Common causes:
# 1. Database connection issue - verify database is running
# 2. Missing environment variables - check docker-compose.yml
# 3. Code error - check logs for error details

# Restart backend
docker compose restart backend
```

### CORS Errors

**Symptom**: Browser console shows CORS policy errors

**Solution**:
```bash
# 1. Check CORS configuration in docker-compose.yml
docker compose config | grep CORS_ORIGIN

# 2. Verify backend CORS settings
docker compose logs backend | grep CORS

# 3. Update CORS_ORIGIN if needed
# Edit docker-compose.yml:
environment:
  CORS_ORIGIN: http://localhost:3000

# 4. Restart backend
docker compose restart backend
```

### Health Check Failing

**Symptom**: Backend container shows "unhealthy" status

**Solution**:
```bash
# Check health check logs
docker inspect llm-metrics-api --format='{{json .State.Health}}' | jq

# Test health endpoint manually
docker exec llm-metrics-api wget -qO- http://localhost:3001/health

# Common causes:
# 1. Application not listening on correct port
# 2. Health endpoint not responding
# 3. Database connection blocking startup

# Increase health check timeout in docker-compose.yml:
healthcheck:
  start_period: 60s  # Increase from 40s
```

## Frontend Issues

### Frontend Shows Blank Page

**Symptom**: Browser shows blank page or loading spinner

**Solution**:
```bash
# 1. Check browser console for errors
# Open DevTools (F12) and check Console tab

# 2. Check frontend logs
docker compose logs frontend

# 3. Verify build artifacts exist
docker exec llm-metrics-frontend ls -la /usr/share/nginx/html

# 4. Check nginx configuration
docker exec llm-metrics-frontend cat /etc/nginx/conf.d/default.conf

# 5. Rebuild frontend
docker compose build --no-cache frontend
docker compose up -d frontend
```

### API Calls Failing from Frontend

**Symptom**: Frontend loads but API calls fail

**Solution**:
```bash
# 1. Check browser Network tab for failed requests

# 2. Verify API URL configuration
docker exec llm-metrics-frontend grep -r "localhost:3001" /usr/share/nginx/html/assets/

# 3. Test API from frontend container
docker exec llm-metrics-frontend wget -qO- http://llm-metrics-api:3001/health

# 4. Check CORS configuration (see CORS Errors section)

# 5. Verify backend is accessible
curl http://localhost:3001/health
```

### Static Assets Not Loading

**Symptom**: CSS/JS files return 404

**Solution**:
```bash
# 1. Check nginx logs
docker compose logs frontend

# 2. Verify files exist
docker exec llm-metrics-frontend ls -la /usr/share/nginx/html/assets/

# 3. Check nginx configuration
docker exec llm-metrics-frontend cat /etc/nginx/conf.d/default.conf

# 4. Rebuild with correct build args
docker compose build --no-cache frontend
docker compose up -d frontend
```

### Missing Favicon (vite.svg)

**Symptom**: Console shows 404 for /vite.svg

**Solution**:
This is a cosmetic issue and doesn't affect functionality. To fix:

```bash
# Create a simple favicon
docker exec llm-metrics-frontend sh -c 'echo "<svg></svg>" > /usr/share/nginx/html/vite.svg'

# Or ignore - it doesn't affect application functionality
```

## Network Issues

### Services Can't Communicate

**Symptom**: Backend can't reach database, frontend can't reach backend

**Solution**:
```bash
# 1. Check network exists
docker network ls | grep llm-metrics

# 2. Verify services are on same network
docker network inspect atl-days_llm-metrics-network

# 3. Test connectivity between services
docker exec llm-metrics-api ping -c 3 postgres
docker exec llm-metrics-frontend wget -qO- http://llm-metrics-api:3001/health

# 4. Recreate network
docker compose down
docker compose up -d
```

### DNS Resolution Failing

**Symptom**: Services can't resolve service names

**Solution**:
```bash
# 1. Check Docker DNS
docker exec llm-metrics-api nslookup postgres

# 2. Use IP address instead of hostname temporarily
docker inspect llm-metrics-db --format='{{.NetworkSettings.Networks.atl-days_llm-metrics-network.IPAddress}}'

# 3. Restart Docker daemon (last resort)
# macOS: Restart Docker Desktop/OrbStack
# Linux: sudo systemctl restart docker
```

## Performance Issues

### Slow Response Times

**Symptom**: API responses take several seconds

**Solution**:
```bash
# 1. Check resource usage
docker stats

# 2. Check database performance (see Database Performance Issues)

# 3. Check for slow queries
docker compose logs backend | grep -i "slow"

# 4. Increase container resources in docker-compose.yml:
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 2G
```

### High Memory Usage

**Symptom**: Containers using excessive memory

**Solution**:
```bash
# 1. Check memory usage
docker stats

# 2. Set memory limits in docker-compose.yml:
deploy:
  resources:
    limits:
      memory: 1G

# 3. Restart services
docker compose restart

# 4. Check for memory leaks in application logs
docker compose logs backend | grep -i "memory"
```

### High CPU Usage

**Symptom**: Containers using high CPU

**Solution**:
```bash
# 1. Check CPU usage
docker stats

# 2. Check for infinite loops or heavy processing
docker compose logs backend --tail=100

# 3. Set CPU limits in docker-compose.yml:
deploy:
  resources:
    limits:
      cpus: '1'

# 4. Profile application if issue persists
```

## General Debugging Tips

### Enable Debug Logging

```bash
# Backend - add to docker-compose.yml
environment:
  LOG_LEVEL: debug

# Restart to apply
docker compose restart backend
```

### Access Container Shell

```bash
# Backend
docker exec -it llm-metrics-api sh

# Frontend
docker exec -it llm-metrics-frontend sh

# Database
docker exec -it llm-metrics-db sh
```

### Check Container Health

```bash
# All services
docker compose ps

# Detailed health status
docker inspect llm-metrics-api --format='{{json .State.Health}}' | jq
docker inspect llm-metrics-frontend --format='{{json .State.Health}}' | jq
docker inspect llm-metrics-db --format='{{json .State.Health}}' | jq
```

### Reset Everything

```bash
# Nuclear option - removes all data
docker compose down -v
docker compose build --no-cache
docker compose up -d

# Run migrations
docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backend/migrations/001_initial_schema.sql
```

## Getting Help

If you're still experiencing issues:

1. Check the [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed setup instructions
2. Review [CHANGELOG.md](CHANGELOG.md) for recent changes
3. Collect diagnostic information:
   ```bash
   # System info
   docker version
   docker compose version
   
   # Service status
   docker compose ps
   
   # Recent logs
   docker compose logs --tail=100 > logs.txt
   
   # Container inspection
   docker inspect llm-metrics-api > api-inspect.json
   ```
4. Open an issue with the diagnostic information

## Common Error Messages

### "Cannot find module"
- **Cause**: Missing dependencies or build issue
- **Fix**: Rebuild container with `docker compose build --no-cache`

### "ECONNREFUSED"
- **Cause**: Service not running or wrong port
- **Fix**: Check service is running with `docker compose ps`

### "relation does not exist"
- **Cause**: Database migrations not run
- **Fix**: Run migrations (see Database Issues section)

### "listen EADDRINUSE"
- **Cause**: Port already in use
- **Fix**: Stop conflicting service or change port

### "no space left on device"
- **Cause**: Disk full
- **Fix**: Run `docker system prune -a --volumes`