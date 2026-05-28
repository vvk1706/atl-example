# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-05-28

### Added
- Initial MVP release of LLM Metrics Performance Analytics application
- Docker containerization for all services (PostgreSQL, Backend API, Frontend)
- Complete database schema with migrations
- RESTful API endpoints for conversations, messages, analytics, and pricing
- React-based frontend with TypeScript
- Dashboard with key metrics overview
- Conversations management interface
- Analytics page with model performance tracking
- Settings page with pricing configuration
- Health check endpoints for all services
- CORS configuration for secure cross-origin requests
- Automated database migrations on deployment
- Docker Compose orchestration for easy deployment

### Database Schema
- `conversations` table with aggregated metrics
- `messages` table with detailed message tracking
- `model_pricing` table with configurable pricing
- `users` table for future user management
- Automated triggers for conversation aggregate updates

### API Endpoints
- `GET /health` - Health check endpoint
- `GET /api/conversations` - List all conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get conversation details
- `DELETE /api/conversations/:id` - Delete conversation
- `PATCH /api/conversations/:id/end` - End conversation
- `GET /api/conversations/:id/messages` - Get conversation messages
- `POST /api/conversations/:id/messages` - Create message
- `GET /api/analytics/overview` - Get analytics overview
- `GET /api/analytics/models` - Get model analytics
- `GET /api/analytics/timeline` - Get timeline data
- `GET /api/pricing/models` - Get all pricing models
- `POST /api/pricing/models` - Create or update pricing

### Infrastructure
- PostgreSQL 14 Alpine container
- Node.js 18 Alpine for backend
- Nginx Alpine for frontend serving
- Docker networking with health checks
- Persistent volume for database data
- Multi-stage Docker builds for optimized images

### Deployment
- Successful container rebuild and deployment on 2026-05-28
- All services verified healthy and operational
- Database migrations executed successfully
- 5 default pricing models seeded (GPT-4, GPT-3.5-turbo, Claude-3-Opus, Claude-3-Sonnet, Claude-3-Haiku)

### Technical Details
- Backend: Express.js with TypeScript
- Frontend: React 18 with Vite and TypeScript
- Database: PostgreSQL 14
- Styling: Tailwind CSS
- API Client: Axios
- Testing: Jest for backend unit tests

### Known Issues
- Missing vite.svg favicon (cosmetic only, no functional impact)

### Security
- Helmet.js for security headers
- CORS configuration
- Environment variable management
- Input validation with express-validator

## [Unreleased]

### Planned Features
- User authentication and authorization
- Real-time metrics updates
- Export functionality for analytics data
- Advanced filtering and search
- Cost optimization recommendations
- Multi-user support
- API rate limiting
- Webhook integrations

---

## Deployment History

### 2026-05-28 17:20 AEST
- **Action**: Full container rebuild and restart
- **Status**: ✅ Successful
- **Services**: All 3 services (postgres, backend, frontend) healthy
- **Database**: Migrations applied, 4 tables created, 5 pricing models seeded
- **Testing**: All endpoints verified working
- **Access**: 
  - Frontend: http://localhost:3000
  - Backend: http://localhost:3001/api
  - Database: localhost:5433

### Troubleshooting Notes
- Docker path issue resolved by using full path: `/usr/local/bin/docker`
- OrbStack credential helper path added to environment
- Database migrations run manually via SQL file execution
- All health checks passing within 40 seconds of startup