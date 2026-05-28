# Quick Start Guide

Get the LLM Metrics Application running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- Git installed

## Installation Steps

### 1. Clone and Setup (2 minutes)

```bash
# Clone the repository
git clone <repository-url>
cd llm-metrics-app

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup (1 minute)

```bash
# Create database
createdb llm_metrics

# Configure backend
cd ../backend
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL=postgresql://postgres:password@localhost:5432/llm_metrics

# Run migrations
npm run build
npm run migrate
```

### 3. Start Development Servers (1 minute)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 4. Access Application (30 seconds)

Open your browser:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Verify Installation

### Test Backend
```bash
curl http://localhost:3001/health
# Should return: {"status":"ok",...}

curl http://localhost:3001/api/pricing/models
# Should return: [{"modelName":"gpt-4",...}]
```

### Test Frontend
1. Navigate to http://localhost:5173
2. You should see the Dashboard
3. Click "Conversations" - should show empty state
4. Click "Analytics" - should show zero metrics
5. Click "Settings" - should show model pricing

## Create Your First Conversation

### Using API (curl)

```bash
# Create conversation
curl -X POST http://localhost:3001/api/conversations \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-user","title":"My First Conversation"}'

# Note the returned ID, then create a message
curl -X POST http://localhost:3001/api/conversations/{CONVERSATION_ID}/messages \
  -H "Content-Type: application/json" \
  -d '{
    "role":"user",
    "content":"Hello, world!",
    "model":"gpt-4",
    "inputTokens":10,
    "outputTokens":0,
    "responseTimeMs":0
  }'

# Add assistant response
curl -X POST http://localhost:3001/api/conversations/{CONVERSATION_ID}/messages \
  -H "Content-Type: application/json" \
  -d '{
    "role":"assistant",
    "content":"Hello! How can I help you?",
    "model":"gpt-4",
    "inputTokens":10,
    "outputTokens":20,
    "responseTimeMs":1500,
    "timeToFirstTokenMs":450
  }'
```

### Using Frontend

The MVP focuses on viewing and analyzing existing data. To add conversations:
1. Use the API endpoints above
2. Or integrate with your LLM application
3. Future versions will include UI for creating conversations

## Common Issues

### Port Already in Use

**Backend (3001):**
```bash
# Find and kill process
lsof -ti:3001 | xargs kill -9

# Or use different port
PORT=3002 npm run dev
```

**Frontend (5173):**
```bash
# Vite will automatically try next available port
# Or specify in vite.config.ts
```

### Database Connection Failed

```bash
# Check PostgreSQL is running
pg_isready

# Test connection
psql -U postgres -d llm_metrics -c "SELECT 1"

# Verify .env settings
cat backend/.env
```

### Migrations Failed

```bash
# Drop and recreate database
dropdb llm_metrics
createdb llm_metrics

# Run migrations again
cd backend
npm run migrate
```

## Next Steps

1. **Explore the Dashboard**
   - View metrics overview
   - Check conversation statistics

2. **Review Documentation**
   - [README.md](README.md) - Full documentation
   - [ARCHITECTURE.md](ARCHITECTURE.md) - System design
   - [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide

3. **Run Tests**
   ```bash
   cd backend
   npm test
   ```

4. **Integrate with Your LLM App**
   - Use the API endpoints
   - Track your conversations
   - Analyze performance

## Development Workflow

### Making Changes

**Backend:**
```bash
cd backend
# Edit files in src/
# Server auto-reloads with tsx watch
```

**Frontend:**
```bash
cd frontend
# Edit files in src/
# Vite hot-reloads automatically
```

### Adding New Features

1. **Backend API Endpoint:**
   - Add route in `src/routes/`
   - Create controller in `src/controllers/`
   - Implement service in `src/services/`
   - Add tests in `src/__tests__/`

2. **Frontend Page:**
   - Create component in `src/pages/`
   - Add route in `src/App.tsx`
   - Create API call in `src/services/api.ts`

### Database Changes

```bash
# Create new migration file
touch backend/migrations/002_your_change.sql

# Add SQL commands
# Run migration
npm run migrate
```

## Useful Commands

### Backend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm test             # Run tests
npm run migrate      # Run database migrations
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm test             # Run tests
npm run lint         # Lint code
```

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/llm_metrics
DB_HOST=localhost
DB_PORT=5432
DB_NAME=llm_metrics
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001/api
```

## Getting Help

- Check [README.md](README.md) for detailed documentation
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for system design
- See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help
- Create an issue on GitHub

## Success! 🎉

You now have a fully functional LLM metrics tracking application running locally. Start tracking your conversations and analyzing performance!

---

**Pro Tips:**
- Keep both terminals running for development
- Use browser DevTools to inspect API calls
- Check backend logs for debugging
- Use PostgreSQL client to inspect database