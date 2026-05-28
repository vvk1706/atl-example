# Deployment Guide

This guide covers deploying the LLM Metrics Application to free cloud services.

## Prerequisites

- GitHub account
- Accounts on chosen hosting platforms
- Git installed locally
- Node.js 18+ installed

## Recommended Free Tier Services

### Database
- **Neon** (Recommended): 500MB storage, 1 project free
- **Supabase**: 500MB storage, 2 projects free
- **ElephantSQL**: 20MB free tier

### Backend
- **Render**: 750 hours/month free
- **Railway**: $5 free credit monthly
- **Fly.io**: Free tier with 3 shared VMs

### Frontend
- **Vercel** (Recommended): Unlimited free deployments
- **Netlify**: 100GB bandwidth/month free
- **Cloudflare Pages**: Unlimited sites free

## Step-by-Step Deployment

### 1. Database Setup (Neon)

1. **Create Account**
   - Go to [neon.tech](https://neon.tech)
   - Sign up with GitHub

2. **Create Database**
   - Click "New Project"
   - Name: `llm-metrics`
   - Region: Choose closest to your users
   - Copy the connection string

3. **Run Migrations**
   ```bash
   cd backend
   DATABASE_URL="your-neon-connection-string" npm run migrate
   ```

### 2. Backend Deployment (Render)

1. **Prepare Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

3. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name**: `llm-metrics-api`
     - **Region**: Choose closest region
     - **Branch**: `main`
     - **Root Directory**: `backend`
     - **Runtime**: Node
     - **Build Command**: `npm install && npm run build`
     - **Start Command**: `npm start`
     - **Plan**: Free

4. **Set Environment Variables**
   ```
   DATABASE_URL=<your-neon-connection-string>
   NODE_ENV=production
   PORT=3001
   CORS_ORIGIN=<your-frontend-url>
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Note your backend URL: `https://llm-metrics-api.onrender.com`

### 3. Frontend Deployment (Vercel)

1. **Create Vercel Account**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with GitHub

2. **Import Project**
   - Click "Add New..." → "Project"
   - Import your GitHub repository
   - Configure:
     - **Framework Preset**: Vite
     - **Root Directory**: `frontend`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`

3. **Set Environment Variable**
   ```
   VITE_API_URL=https://llm-metrics-api.onrender.com/api
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment (2-3 minutes)
   - Your app will be live at: `https://your-app.vercel.app`

5. **Update Backend CORS**
   - Go back to Render
   - Update `CORS_ORIGIN` to your Vercel URL
   - Redeploy backend

### 4. Verify Deployment

1. **Test Backend**
   ```bash
   curl https://llm-metrics-api.onrender.com/health
   ```
   Should return: `{"status":"ok",...}`

2. **Test Frontend**
   - Visit your Vercel URL
   - Check if dashboard loads
   - Verify API connection

3. **Test Full Flow**
   - Create a conversation
   - Add messages
   - View analytics
   - Check settings

## Alternative Deployments

### Backend on Railway

1. **Create Account** at [railway.app](https://railway.app)

2. **New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure**
   - Root directory: `backend`
   - Build command: `npm install && npm run build`
   - Start command: `npm start`

4. **Environment Variables**
   ```
   DATABASE_URL=<connection-string>
   NODE_ENV=production
   CORS_ORIGIN=<frontend-url>
   ```

### Frontend on Netlify

1. **Create Account** at [netlify.com](https://netlify.com)

2. **New Site**
   - Click "Add new site" → "Import an existing project"
   - Connect GitHub

3. **Configure**
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **Environment Variables**
   ```
   VITE_API_URL=<backend-url>/api
   ```

## Database Alternatives

### Supabase Setup

1. Create project at [supabase.com](https://supabase.com)
2. Go to Settings → Database
3. Copy connection string
4. Run migrations:
   ```bash
   DATABASE_URL="<supabase-url>" npm run migrate
   ```

### ElephantSQL Setup

1. Create account at [elephantsql.com](https://elephantsql.com)
2. Create new instance (Tiny Turtle - Free)
3. Copy URL
4. Run migrations

## CI/CD with GitHub Actions

The included `.github/workflows/deploy.yml` provides:
- Automated testing on push
- Deployment on merge to main
- Environment-specific builds

### Setup Secrets

Add to GitHub repository secrets:
```
RENDER_DEPLOY_HOOK=<your-render-webhook>
VERCEL_TOKEN=<your-vercel-token>
DATABASE_URL=<production-database-url>
```

## Post-Deployment

### 1. Monitor Application

**Render Dashboard**
- View logs
- Monitor resource usage
- Check deployment status

**Vercel Dashboard**
- View analytics
- Monitor performance
- Check build logs

### 2. Set Up Custom Domain (Optional)

**Vercel**
1. Go to Project Settings → Domains
2. Add your domain
3. Configure DNS records

**Render**
1. Go to Settings → Custom Domain
2. Add domain
3. Update DNS

### 3. Enable HTTPS

Both Vercel and Render provide automatic HTTPS with Let's Encrypt certificates.

## Troubleshooting

### Backend Issues

**Database Connection Failed**
```bash
# Check connection string
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

**Migrations Not Running**
```bash
# Manually run migrations
cd backend
npm run build
DATABASE_URL="<url>" node dist/migrations/run.js
```

**CORS Errors**
- Verify `CORS_ORIGIN` matches frontend URL exactly
- Include protocol (https://)
- No trailing slash

### Frontend Issues

**API Calls Failing**
- Check `VITE_API_URL` is set correctly
- Verify backend is running
- Check browser console for errors

**Build Failures**
```bash
# Test build locally
cd frontend
npm run build

# Check for TypeScript errors
npm run lint
```

### Performance Issues

**Render Free Tier**
- Spins down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds
- Consider upgrading for production use

**Database Limits**
- Monitor storage usage
- Implement data retention policies
- Archive old conversations

## Monitoring & Maintenance

### Health Checks

Set up monitoring:
- [UptimeRobot](https://uptimerobot.com) - Free monitoring
- [Pingdom](https://pingdom.com) - Free tier available

Monitor endpoint:
```
https://your-backend-url/health
```

### Backup Strategy

**Database Backups**
- Neon: Automatic backups included
- Manual backup:
  ```bash
  pg_dump $DATABASE_URL > backup.sql
  ```

**Code Backups**
- GitHub repository serves as backup
- Tag releases for version control

### Updates

**Dependency Updates**
```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Test thoroughly before deploying
```

**Database Migrations**
```bash
# Create new migration
# Add SQL file to backend/migrations/
# Name format: 002_description.sql

# Deploy
git push origin main
# Migrations run automatically on deployment
```

## Cost Optimization

### Free Tier Limits

**Neon**
- 500MB storage
- 1 project
- Unlimited queries

**Render**
- 750 hours/month
- 512MB RAM
- Shared CPU

**Vercel**
- Unlimited deployments
- 100GB bandwidth
- 100 builds/day

### Staying Within Limits

1. **Database**
   - Implement data retention
   - Archive old conversations
   - Monitor storage usage

2. **Backend**
   - Optimize queries
   - Use connection pooling
   - Cache when possible

3. **Frontend**
   - Optimize bundle size
   - Use CDN for assets
   - Implement lazy loading

## Security Checklist

- [ ] Environment variables set correctly
- [ ] HTTPS enabled
- [ ] CORS configured properly
- [ ] Database credentials secure
- [ ] No secrets in code
- [ ] Input validation enabled
- [ ] Rate limiting considered
- [ ] Error messages don't leak info

## Support

For deployment issues:
1. Check service status pages
2. Review deployment logs
3. Consult platform documentation
4. Create GitHub issue

---

**Congratulations!** Your LLM Metrics Application is now deployed and accessible worldwide. 🎉