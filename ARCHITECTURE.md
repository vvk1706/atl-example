# Architecture Documentation

## System Overview

The LLM Metrics Application follows a modern three-tier architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                     Client Layer                         │
│  (React SPA - Vite, TypeScript, Tailwind CSS)          │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
                     │
┌────────────────────▼────────────────────────────────────┐
│                  API Layer                               │
│  (Express.js - TypeScript, REST endpoints)              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Controllers → Services → Models                  │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │ SQL
                     │
┌────────────────────▼────────────────────────────────────┐
│                 Data Layer                               │
│  (PostgreSQL - Relational Database)                     │
└─────────────────────────────────────────────────────────┘
```

## Backend Architecture

### Layered Architecture

#### 1. Routes Layer
- Defines API endpoints
- Maps HTTP methods to controller functions
- Handles request routing

#### 2. Controllers Layer
- Handles HTTP requests and responses
- Validates input data
- Calls appropriate service methods
- Formats responses

#### 3. Services Layer
- Contains business logic
- Orchestrates data operations
- Performs calculations and transformations
- Manages transactions

#### 4. Models Layer
- Defines data structures
- Handles database queries
- Maps database rows to TypeScript objects

### Key Components

#### Database Connection Pool
```typescript
// config/database.ts
- Manages PostgreSQL connections
- Connection pooling for performance
- Graceful shutdown handling
```

#### Middleware
```typescript
// middleware/errorHandler.ts
- Global error handling
- Request validation
- CORS configuration
- Security headers (Helmet)
```

#### Utilities
```typescript
// utils/calculations.ts
- Cost calculations
- Token metrics
- Statistical functions
```

## Frontend Architecture

### Component Structure

```
src/
├── pages/              # Route-level components
│   ├── Dashboard.tsx
│   ├── ConversationsList.tsx
│   ├── ConversationDetail.tsx
│   ├── Analytics.tsx
│   └── Settings.tsx
├── components/         # Reusable components
├── services/          # API client
│   └── api.ts
├── types/             # TypeScript definitions
├── hooks/             # Custom React hooks
└── utils/             # Helper functions
```

### State Management
- React hooks (useState, useEffect)
- Component-level state
- No global state management (suitable for MVP)

### API Integration
- Axios for HTTP requests
- Centralized API client
- Type-safe responses

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────┐
│  conversations  │
│─────────────────│
│ id (PK)         │
│ user_id         │
│ title           │
│ created_at      │
│ total_cost      │
│ total_tokens    │
└────────┬────────┘
         │
         │ 1:N
         │
┌────────▼────────┐
│    messages     │
│─────────────────│
│ id (PK)         │
│ conversation_id │◄─── FK
│ role            │
│ content         │
│ model           │
│ input_tokens    │
│ output_tokens   │
│ cost            │
│ response_time   │
└─────────────────┘

┌─────────────────┐
│ model_pricing   │
│─────────────────│
│ id (PK)         │
│ model_name      │
│ input_price     │
│ output_price    │
│ effective_from  │
└─────────────────┘
```

### Indexes
- `conversations.user_id` - Fast user queries
- `conversations.created_at` - Time-based filtering
- `messages.conversation_id` - Join optimization
- `messages.model` - Model analytics
- `model_pricing.model_name` - Pricing lookups

### Triggers
- `update_conversation_aggregates` - Auto-updates conversation totals when messages change

## Data Flow

### Creating a Message

```
1. User submits message via frontend
   ↓
2. POST /api/conversations/:id/messages
   ↓
3. Controller validates request
   ↓
4. Service fetches model pricing
   ↓
5. Service calculates cost & metrics
   ↓
6. Service inserts message to DB
   ↓
7. Trigger updates conversation totals
   ↓
8. Response sent to frontend
   ↓
9. UI updates with new data
```

### Analytics Query Flow

```
1. User navigates to Analytics page
   ↓
2. GET /api/analytics/overview
   ↓
3. Service executes aggregation query
   ↓
4. Database performs GROUP BY operations
   ↓
5. Results formatted and returned
   ↓
6. Frontend renders charts
```

## Security Considerations

### Backend
- Input validation with express-validator
- SQL injection prevention (parameterized queries)
- CORS configuration
- Helmet for security headers
- Environment variable protection

### Frontend
- XSS prevention (React's built-in escaping)
- HTTPS in production
- API URL configuration
- No sensitive data in client

## Performance Optimizations

### Database
- Connection pooling (max 20 connections)
- Indexed columns for fast queries
- Efficient JOIN operations
- Pagination for large datasets

### Backend
- Async/await for non-blocking I/O
- Error handling without crashes
- Response time < 200ms target

### Frontend
- Code splitting with Vite
- Lazy loading of routes
- Optimized bundle size
- Debounced search inputs

## Scalability

### Horizontal Scaling
- Stateless API design
- Database connection pooling
- Load balancer ready

### Vertical Scaling
- Efficient queries
- Proper indexing
- Caching opportunities (future)

## Monitoring & Logging

### Backend Logging
```typescript
- Request/response logging
- Error tracking
- Performance metrics
- Database query logging
```

### Health Checks
```
GET /health
- Returns server status
- Database connectivity
- Environment info
```

## Deployment Architecture

### Production Setup

```
┌──────────────┐
│   Vercel     │  Frontend (Static)
└──────┬───────┘
       │
       │ HTTPS
       │
┌──────▼───────┐
│   Render     │  Backend API
└──────┬───────┘
       │
       │ SSL
       │
┌──────▼───────┐
│     Neon     │  PostgreSQL
└──────────────┘
```

### CI/CD Pipeline
1. Push to main branch
2. GitHub Actions triggered
3. Run tests (backend & frontend)
4. Build applications
5. Deploy to hosting platforms
6. Run database migrations
7. Health check verification

## Future Enhancements

### Planned Improvements
- Redis caching layer
- WebSocket for real-time updates
- Message queue for async processing
- Microservices architecture
- GraphQL API option
- Advanced monitoring (Sentry, DataDog)

## Technology Decisions

### Why PostgreSQL?
- ACID compliance
- Complex queries support
- JSON support (JSONB)
- Mature ecosystem
- Free tier availability

### Why Express.js?
- Lightweight and fast
- Large ecosystem
- TypeScript support
- Easy to learn
- Production-ready

### Why React?
- Component reusability
- Large community
- TypeScript integration
- Rich ecosystem
- Performance optimizations

### Why Vite?
- Fast development server
- Optimized builds
- Modern tooling
- TypeScript support
- Better DX than CRA

## Development Workflow

1. **Local Development**
   - Backend: `npm run dev` (port 3001)
   - Frontend: `npm run dev` (port 5173)
   - Database: Local PostgreSQL

2. **Testing**
   - Unit tests: Jest
   - Integration tests: Supertest
   - E2E tests: (Future)

3. **Deployment**
   - Automated via GitHub Actions
   - Environment-specific configs
   - Database migrations

## Conclusion

This architecture provides:
- ✅ Clear separation of concerns
- ✅ Scalability potential
- ✅ Maintainability
- ✅ Type safety
- ✅ Performance
- ✅ Security
- ✅ Testability

The design follows industry best practices while remaining simple enough for rapid development and iteration.