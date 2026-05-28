# LLM Chat Conversation Performance Metrics Application

A comprehensive web application for tracking, analyzing, and visualizing performance metrics for LLM chat conversations, including token usage, response times, costs, and conversation quality indicators.

## 📖 Documentation

- **[Quick Start Guide](QUICKSTART.md)** - Get up and running in 5 minutes
- **[Deployment Guide](DEPLOYMENT_GUIDE.md)** - Complete Docker deployment instructions
- **[Troubleshooting](TROUBLESHOOTING.md)** - Common issues and solutions
- **[Changelog](CHANGELOG.md)** - Version history and updates
- **[Architecture](ARCHITECTURE.md)** - System design and architecture details

## 🚀 Features

- **Real-time Metrics Tracking**: Monitor token usage, response times, and costs
- **Conversation Management**: Create, view, and manage LLM conversations
- **Analytics Dashboard**: Visualize performance metrics with interactive charts
- **Model Comparison**: Compare performance across different LLM models
- **Cost Tracking**: Accurate cost calculations based on configurable pricing
- **RESTful API**: Well-documented API for integration

## 📋 Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Build Tool**: Vite

## 🏗️ Architecture

```
llm-metrics-app/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Custom middleware
│   │   ├── utils/          # Utility functions
│   │   └── types/          # TypeScript types
│   ├── migrations/         # Database migrations
│   └── __tests__/          # Test files
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API client
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   └── public/             # Static assets
└── docs/                   # Documentation
```

## 🚦 Getting Started

### Quick Start with Docker (Recommended)

The fastest way to get started is using Docker:

```bash
# Clone the repository
git clone <repository-url>
cd ATL-days

# Start all services
docker compose up -d

# Run database migrations
docker exec -i llm-metrics-db psql -U postgres -d llm_metrics < backend/migrations/001_initial_schema.sql

# Access the application
open http://localhost:3000
```

**Services:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api
- Database: localhost:5433

For detailed Docker deployment instructions, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

### Local Development Setup

#### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd llm-metrics-app
```

2. **Set up the database**
```bash
# Create PostgreSQL database
createdb llm_metrics

# Or using psql
psql -U postgres
CREATE DATABASE llm_metrics;
\q
```

3. **Install backend dependencies**
```bash
cd backend
npm install
```

4. **Configure backend environment**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

Example `.env`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/llm_metrics
DB_HOST=localhost
DB_PORT=5432
DB_NAME=llm_metrics
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

5. **Run database migrations**
```bash
npm run build
npm run migrate
```

6. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

7. **Start development servers**

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

8. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

## 📚 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### Conversations

**Create Conversation**
```http
POST /conversations
Content-Type: application/json

{
  "userId": "string",
  "title": "string (optional)"
}
```

**List Conversations**
```http
GET /conversations?page=1&limit=20&userId=string
```

**Get Conversation**
```http
GET /conversations/:id
```

**Delete Conversation**
```http
DELETE /conversations/:id
```

#### Messages

**Create Message**
```http
POST /conversations/:id/messages
Content-Type: application/json

{
  "role": "user|assistant|system",
  "content": "string",
  "model": "string",
  "inputTokens": number,
  "outputTokens": number,
  "responseTimeMs": number,
  "timeToFirstTokenMs": number (optional),
  "metadata": object (optional)
}
```

**Get Messages**
```http
GET /conversations/:id/messages
```

#### Analytics

**Get Overview**
```http
GET /analytics/overview?startDate=ISO8601&endDate=ISO8601&userId=string
```

**Get Model Analytics**
```http
GET /analytics/models?startDate=ISO8601&endDate=ISO8601&userId=string
```

**Get Timeline**
```http
GET /analytics/timeline?interval=hour|day|week&startDate=ISO8601&endDate=ISO8601
```

#### Pricing

**Get All Pricing**
```http
GET /pricing/models
```

**Update Pricing**
```http
POST /pricing/models
Content-Type: application/json

{
  "modelName": "string",
  "inputTokenPrice": number,
  "outputTokenPrice": number
}
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test                 # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # With coverage
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🐳 Docker Deployment

### Current Deployment Status

✅ **Version 1.0.0 deployed on 2026-05-28**

All services are containerized and running:
- PostgreSQL 14 (port 5433)
- Backend API (port 3001)
- Frontend (port 3000)

### Docker Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down

# Rebuild containers
docker compose build --no-cache
docker compose up -d

# Check service health
docker compose ps
```

### Troubleshooting Docker

If you encounter Docker path issues on macOS with OrbStack:

```bash
export PATH="/usr/local/bin:/Applications/OrbStack.app/Contents/MacOS/xbin:$PATH"
/usr/local/bin/docker compose up -d
```

For detailed deployment instructions and troubleshooting, see:
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Complete deployment guide
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Common issues and solutions

### Cloud Deployment

For production deployment to cloud platforms (AWS, GCP, Azure):
- Use managed PostgreSQL services
- Deploy containers to ECS, Cloud Run, or AKS
- Configure environment variables for production
- Set up SSL/TLS certificates
- Implement monitoring and logging

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for production considerations.

## 📊 Database Schema

### Tables

**conversations**
- id (UUID, PRIMARY KEY)
- user_id (VARCHAR)
- title (VARCHAR)
- created_at, updated_at, ended_at (TIMESTAMP)
- total_duration_ms, total_cost, total_tokens, message_count

**messages**
- id (UUID, PRIMARY KEY)
- conversation_id (UUID, FOREIGN KEY)
- role (ENUM: user, assistant, system)
- content (TEXT)
- model, input_tokens, output_tokens, total_tokens
- response_time_ms, time_to_first_token_ms, tokens_per_second
- cost (DECIMAL)
- created_at (TIMESTAMP)
- metadata (JSONB)

**model_pricing**
- id (SERIAL, PRIMARY KEY)
- model_name (VARCHAR, UNIQUE)
- input_token_price, output_token_price (DECIMAL)
- effective_from, effective_until (TIMESTAMP)

## 🔧 Configuration

### Model Pricing

Default pricing (per 1K tokens):
- GPT-4: $0.03 input, $0.06 output
- GPT-3.5-turbo: $0.0015 input, $0.002 output
- Claude 3 Opus: $0.015 input, $0.075 output
- Claude 3 Sonnet: $0.003 input, $0.015 output
- Claude 3 Haiku: $0.00025 input, $0.00125 output

Update pricing via Settings page or API.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues
- Review [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for setup help
- Check [CHANGELOG.md](CHANGELOG.md) for recent changes
- Create an issue on GitHub
- Review API documentation above

## 🎯 Roadmap

- [ ] User authentication
- [ ] Real-time metrics updates
- [ ] Export functionality (CSV/JSON)
- [ ] Advanced filtering and search
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Webhook integrations
- [ ] Custom metric definitions

## 📈 Performance

- API response time: < 200ms for simple queries
- Supports 1000+ conversations without degradation
- Optimized database queries with proper indexing
- Efficient pagination for large datasets

---

Built with ❤️ for LLM developers and researchers