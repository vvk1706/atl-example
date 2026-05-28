# LLM Chat Conversation Performance Metrics Application - Requirements

## 1. Project Overview

### 1.1 Purpose
Build a web application to track, analyze, and visualize performance metrics for LLM chat conversations, including token usage, response times, costs, and conversation quality indicators.

### 1.2 Technology Stack
- **Frontend**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL
- **Hosting**: Free cloud resources (detailed below)

---

## 2. Free Cloud Resources

### 2.1 Recommended Free Tier Services
- **Database**: 
  - [Neon](https://neon.tech) - PostgreSQL (500MB storage, 1 project free)
  - [Supabase](https://supabase.com) - PostgreSQL (500MB storage, 2 projects free)
  - [ElephantSQL](https://www.elephantsql.com) - PostgreSQL (20MB free tier)

- **Backend Hosting**:
  - [Render](https://render.com) - Free tier with 750 hours/month
  - [Railway](https://railway.app) - $5 free credit monthly
  - [Fly.io](https://fly.io) - Free tier with 3 shared VMs

- **Frontend Hosting**:
  - [Vercel](https://vercel.com) - Unlimited free deployments
  - [Netlify](https://netlify.com) - 100GB bandwidth/month free
  - [Cloudflare Pages](https://pages.cloudflare.com) - Unlimited sites free

- **Additional Services**:
  - [GitHub](https://github.com) - Free repository hosting
  - [GitHub Actions](https://github.com/features/actions) - 2,000 minutes/month free CI/CD

---

## 3. Core Features

### 3.1 Conversation Tracking
- **REQ-001**: Record individual chat messages with metadata
  - Message ID (UUID)
  - Conversation ID (UUID)
  - Timestamp
  - Role (user/assistant/system)
  - Content
  - Model used (e.g., gpt-4, claude-3, etc.)

- **REQ-002**: Track conversation sessions
  - Conversation ID
  - Start/end timestamps
  - Total duration
  - User identifier
  - Conversation title/topic

### 3.2 Performance Metrics

#### 3.2.1 Token Metrics
- **REQ-003**: Track token usage per message
  - Input tokens
  - Output tokens
  - Total tokens
  - Token limit for model

- **REQ-004**: Calculate conversation-level token statistics
  - Total tokens used
  - Average tokens per message
  - Token efficiency ratio

#### 3.2.2 Timing Metrics
- **REQ-005**: Measure response times
  - Time to first token (TTFT)
  - Total response time
  - Tokens per second (throughput)

- **REQ-006**: Track latency patterns
  - Average response time
  - P50, P95, P99 percentiles
  - Peak vs off-peak performance

#### 3.2.3 Cost Metrics
- **REQ-007**: Calculate costs per conversation
  - Input token cost
  - Output token cost
  - Total conversation cost
  - Cost per message

- **REQ-008**: Support multiple pricing models
  - Configurable pricing per model
  - Different rates for input/output tokens
  - Historical pricing tracking

#### 3.2.4 Quality Metrics
- **REQ-009**: Track conversation quality indicators
  - Message length distribution
  - Turn count
  - User satisfaction rating (optional)
  - Error/retry count

---

## 4. Database Schema

### 4.1 Core Tables

#### 4.1.1 `conversations` Table
```sql
- id (UUID, PRIMARY KEY)
- user_id (VARCHAR)
- title (VARCHAR)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- ended_at (TIMESTAMP, nullable)
- total_duration_ms (INTEGER)
- total_cost (DECIMAL)
- total_tokens (INTEGER)
- message_count (INTEGER)
```

#### 4.1.2 `messages` Table
```sql
- id (UUID, PRIMARY KEY)
- conversation_id (UUID, FOREIGN KEY)
- role (ENUM: 'user', 'assistant', 'system')
- content (TEXT)
- model (VARCHAR)
- input_tokens (INTEGER)
- output_tokens (INTEGER)
- total_tokens (INTEGER)
- response_time_ms (INTEGER)
- time_to_first_token_ms (INTEGER, nullable)
- tokens_per_second (DECIMAL, nullable)
- cost (DECIMAL)
- created_at (TIMESTAMP)
- metadata (JSONB, nullable)
```

#### 4.1.3 `model_pricing` Table
```sql
- id (SERIAL, PRIMARY KEY)
- model_name (VARCHAR, UNIQUE)
- input_token_price (DECIMAL) -- price per 1K tokens
- output_token_price (DECIMAL) -- price per 1K tokens
- effective_from (TIMESTAMP)
- effective_until (TIMESTAMP, nullable)
- created_at (TIMESTAMP)
```

#### 4.1.4 `users` Table (Optional)
```sql
- id (UUID, PRIMARY KEY)
- username (VARCHAR, UNIQUE)
- email (VARCHAR, UNIQUE)
- created_at (TIMESTAMP)
- last_active (TIMESTAMP)
```

---

## 5. API Endpoints

### 5.1 Conversation Endpoints

#### POST `/api/conversations`
Create a new conversation
```json
Request: {
  "userId": "string",
  "title": "string (optional)"
}
Response: {
  "id": "uuid",
  "userId": "string",
  "title": "string",
  "createdAt": "timestamp"
}
```

#### GET `/api/conversations`
List all conversations with pagination
```
Query params: ?page=1&limit=20&userId=string
Response: {
  "conversations": [...],
  "total": number,
  "page": number,
  "limit": number
}
```

#### GET `/api/conversations/:id`
Get conversation details with metrics
```json
Response: {
  "id": "uuid",
  "title": "string",
  "totalCost": number,
  "totalTokens": number,
  "messageCount": number,
  "duration": number,
  "messages": [...]
}
```

#### DELETE `/api/conversations/:id`
Delete a conversation

### 5.2 Message Endpoints

#### POST `/api/conversations/:id/messages`
Add a message to conversation
```json
Request: {
  "role": "user|assistant|system",
  "content": "string",
  "model": "string",
  "inputTokens": number,
  "outputTokens": number,
  "responseTimeMs": number,
  "timeToFirstTokenMs": number (optional),
  "metadata": object (optional)
}
Response: {
  "id": "uuid",
  "conversationId": "uuid",
  "cost": number,
  "tokensPerSecond": number,
  ...
}
```

#### GET `/api/conversations/:id/messages`
Get all messages for a conversation

### 5.3 Analytics Endpoints

#### GET `/api/analytics/overview`
Get overall statistics
```json
Query params: ?startDate=ISO8601&endDate=ISO8601&userId=string
Response: {
  "totalConversations": number,
  "totalMessages": number,
  "totalTokens": number,
  "totalCost": number,
  "averageResponseTime": number,
  "averageTokensPerMessage": number
}
```

#### GET `/api/analytics/models`
Get metrics grouped by model
```json
Response: {
  "models": [
    {
      "name": "string",
      "messageCount": number,
      "totalTokens": number,
      "totalCost": number,
      "averageResponseTime": number
    }
  ]
}
```

#### GET `/api/analytics/timeline`
Get metrics over time
```
Query params: ?interval=hour|day|week&startDate=ISO8601&endDate=ISO8601
Response: {
  "timeline": [
    {
      "timestamp": "ISO8601",
      "messageCount": number,
      "totalTokens": number,
      "totalCost": number,
      "averageResponseTime": number
    }
  ]
}
```

### 5.4 Pricing Endpoints

#### GET `/api/pricing/models`
Get current pricing for all models

#### POST `/api/pricing/models`
Add or update model pricing (admin)
```json
Request: {
  "modelName": "string",
  "inputTokenPrice": number,
  "outputTokenPrice": number
}
```

---

## 6. Frontend Requirements

### 6.1 Pages/Views

#### 6.1.1 Dashboard (Home)
- **REQ-010**: Display key metrics overview
  - Total conversations
  - Total cost (today, this week, this month)
  - Total tokens used
  - Average response time
  - Cost trend chart
  - Token usage trend chart

#### 6.1.2 Conversations List
- **REQ-011**: Show all conversations in a table/list
  - Sortable columns (date, cost, tokens, duration)
  - Filterable by date range, model
  - Search by title/content
  - Pagination

#### 6.1.3 Conversation Detail
- **REQ-012**: Display individual conversation
  - Message thread view
  - Per-message metrics (tokens, cost, time)
  - Conversation summary metrics
  - Export conversation (JSON/CSV)

#### 6.1.4 Analytics
- **REQ-013**: Visualize metrics with charts
  - Cost over time (line chart)
  - Token usage by model (pie/bar chart)
  - Response time distribution (histogram)
  - Messages per day (bar chart)
  - Model comparison table

#### 6.1.5 Settings
- **REQ-014**: Configure application settings
  - Model pricing configuration
  - User preferences
  - Export/import data

### 6.2 UI Components

#### 6.2.1 Metric Cards
- Display single metric with trend indicator
- Color-coded (green/red) for positive/negative trends

#### 6.2.2 Data Tables
- Sortable columns
- Pagination controls
- Row actions (view, delete)
- Responsive design

#### 6.2.3 Charts
- Line charts for time series
- Bar charts for comparisons
- Pie charts for distributions
- Responsive and interactive (tooltips, zoom)

#### 6.2.4 Forms
- Conversation creation
- Message logging
- Pricing configuration
- Validation and error handling

---

## 7. Technical Requirements

### 7.1 Backend

#### 7.1.1 API Design
- **REQ-015**: RESTful API design
- **REQ-016**: JSON request/response format
- **REQ-017**: Proper HTTP status codes
- **REQ-018**: Error handling with descriptive messages

#### 7.1.2 Database
- **REQ-019**: PostgreSQL connection pooling
- **REQ-020**: Database migrations (using tool like `node-pg-migrate` or `knex`)
- **REQ-021**: Indexes on frequently queried columns
- **REQ-022**: JSONB for flexible metadata storage

#### 7.1.3 Performance
- **REQ-023**: Response time < 200ms for simple queries
- **REQ-024**: Pagination for large datasets
- **REQ-025**: Database query optimization
- **REQ-026**: Caching for analytics queries (optional)

#### 7.1.4 Security
- **REQ-027**: Input validation and sanitization
- **REQ-028**: SQL injection prevention (parameterized queries)
- **REQ-029**: CORS configuration
- **REQ-030**: Rate limiting (optional)
- **REQ-031**: Environment variables for sensitive data

### 7.2 Frontend

#### 7.2.1 Architecture
- **REQ-032**: Component-based architecture
- **REQ-033**: State management (React Context or Zustand)
- **REQ-034**: API client with error handling
- **REQ-035**: TypeScript for type safety

#### 7.2.2 UI/UX
- **REQ-036**: Responsive design (mobile, tablet, desktop)
- **REQ-037**: Loading states for async operations
- **REQ-038**: Error messages and user feedback
- **REQ-039**: Accessible UI (WCAG 2.1 Level AA)
- **REQ-040**: Dark mode support (optional)

#### 7.2.3 Performance
- **REQ-041**: Code splitting and lazy loading
- **REQ-042**: Optimized bundle size
- **REQ-043**: Image optimization
- **REQ-044**: Debounced search inputs

### 7.3 DevOps

#### 7.3.1 Development
- **REQ-045**: Local development environment setup
- **REQ-046**: Hot reload for frontend and backend
- **REQ-047**: Environment-specific configurations

#### 7.3.2 Deployment
- **REQ-048**: Automated deployment pipeline (GitHub Actions)
- **REQ-049**: Separate staging and production environments
- **REQ-050**: Database migration on deployment
- **REQ-051**: Health check endpoints

#### 7.3.3 Monitoring
- **REQ-052**: Application logging
- **REQ-053**: Error tracking (optional: Sentry free tier)
- **REQ-054**: Basic analytics (optional)

---

## 8. Data Flow

### 8.1 Message Logging Flow
1. User initiates LLM conversation
2. Application sends message to LLM API
3. Track start time
4. Receive response from LLM
5. Calculate metrics (tokens, time, cost)
6. POST to `/api/conversations/:id/messages`
7. Backend calculates cost based on pricing table
8. Store message in database
9. Update conversation aggregates
10. Return confirmation to frontend

### 8.2 Analytics Query Flow
1. User navigates to analytics page
2. Frontend requests data from `/api/analytics/*`
3. Backend queries database with aggregations
4. Apply filters (date range, model, user)
5. Format data for charts
6. Return JSON response
7. Frontend renders charts with data

---

## 9. Sample Data Structure

### 9.1 Example Conversation Record
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "user123",
  "title": "Code Review Discussion",
  "createdAt": "2026-05-27T10:00:00Z",
  "endedAt": "2026-05-27T10:15:30Z",
  "totalDurationMs": 930000,
  "totalCost": 0.0245,
  "totalTokens": 3500,
  "messageCount": 8,
  "messages": [
    {
      "id": "msg-001",
      "role": "user",
      "content": "Can you review this code?",
      "model": "gpt-4",
      "inputTokens": 150,
      "outputTokens": 0,
      "totalTokens": 150,
      "responseTimeMs": 0,
      "cost": 0.0045,
      "createdAt": "2026-05-27T10:00:00Z"
    },
    {
      "id": "msg-002",
      "role": "assistant",
      "content": "I'll review your code...",
      "model": "gpt-4",
      "inputTokens": 150,
      "outputTokens": 500,
      "totalTokens": 650,
      "responseTimeMs": 2500,
      "timeToFirstTokenMs": 450,
      "tokensPerSecond": 200,
      "cost": 0.0195,
      "createdAt": "2026-05-27T10:00:03Z"
    }
  ]
}
```

---

## 10. Implementation Phases

### Phase 1: MVP (Minimum Viable Product)
- Basic database schema
- Core API endpoints (conversations, messages)
- Simple dashboard with key metrics
- Conversation list and detail views
- Manual message logging

### Phase 2: Analytics
- Analytics endpoints
- Chart visualizations
- Model comparison
- Time-based filtering

### Phase 3: Enhanced Features
- Automated LLM integration
- Real-time metrics updates
- Export functionality
- Advanced filtering and search

### Phase 4: Polish
- Dark mode
- Performance optimization
- Enhanced error handling
- User authentication (optional)

---

## 11. Dependencies

### 11.1 Backend Dependencies
```json
{
  "express": "^4.18.0",
  "pg": "^8.11.0",
  "dotenv": "^16.0.0",
  "cors": "^2.8.5",
  "helmet": "^7.0.0",
  "express-validator": "^7.0.0",
  "uuid": "^9.0.0"
}
```

### 11.2 Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "axios": "^1.6.0",
  "recharts": "^2.10.0",
  "date-fns": "^3.0.0",
  "tailwindcss": "^3.4.0",
  "lucide-react": "^0.300.0"
}
```

---

## 12. Success Criteria

- **REQ-055**: Application successfully tracks and displays LLM conversation metrics
- **REQ-056**: All API endpoints respond within acceptable time limits
- **REQ-057**: Frontend is responsive across devices
- **REQ-058**: Cost calculations are accurate within 0.1%
- **REQ-059**: Application can handle 1000+ conversations without performance degradation
- **REQ-060**: Successfully deployed to free cloud resources

---

## 13. Future Enhancements (Out of Scope for MVP)

- Multi-user support with authentication
- Real-time collaboration
- Webhook integrations
- Custom metric definitions
- AI-powered insights and recommendations
- Budget alerts and notifications
- API key management for multiple LLM providers
- Conversation tagging and categorization
- Advanced search with full-text indexing
- Data retention policies
- Backup and restore functionality

---

## 14. Documentation Requirements

- **REQ-061**: README with setup instructions
- **REQ-062**: API documentation (OpenAPI/Swagger)
- **REQ-063**: Database schema documentation
- **REQ-064**: Deployment guide
- **REQ-065**: Environment variables documentation

---

## 15. Testing Requirements

- **REQ-066**: Unit tests for critical backend functions
- **REQ-067**: API endpoint integration tests
- **REQ-068**: Frontend component tests (optional)
- **REQ-069**: Manual testing checklist
- **REQ-070**: Performance testing for analytics queries

---

## Appendix A: Model Pricing Reference (as of 2026)

| Model | Input (per 1K tokens) | Output (per 1K tokens) |
|-------|----------------------|------------------------|
| GPT-4 | $0.03 | $0.06 |
| GPT-3.5-turbo | $0.0015 | $0.002 |
| Claude 3 Opus | $0.015 | $0.075 |
| Claude 3 Sonnet | $0.003 | $0.015 |
| Claude 3 Haiku | $0.00025 | $0.00125 |

*Note: Prices are approximate and should be verified with provider documentation*

---

## Appendix B: Recommended Project Structure

```
llm-metrics-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── controllers/
│   │   │   ├── conversations.controller.ts
│   │   │   ├── messages.controller.ts
│   │   │   ├── analytics.controller.ts
│   │   │   └── pricing.controller.ts
│   │   ├── models/
│   │   │   ├── conversation.model.ts
│   │   │   ├── message.model.ts
│   │   │   └── pricing.model.ts
│   │   ├── routes/
│   │   │   ├── conversations.routes.ts
│   │   │   ├── messages.routes.ts
│   │   │   ├── analytics.routes.ts
│   │   │   └── pricing.routes.ts
│   │   ├── services/
│   │   │   ├── conversation.service.ts
│   │   │   ├── message.service.ts
│   │   │   ├── analytics.service.ts
│   │   │   └── pricing.service.ts
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── validation.ts
│   │   ├── utils/
│   │   │   └── calculations.ts
│   │   └── index.ts
│   ├── migrations/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/
│   │   │   ├── Conversations/
│   │   │   ├── Analytics/
│   │   │   ├── Charts/
│   │   │   └── common/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ConversationsList.tsx
│   │   │   ├── ConversationDetail.tsx
│   │   │   ├── Analytics.tsx
│   │   │   └── Settings.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── .github/
│   └── workflows/
│       └── deploy.yml
├── README.md
└── .gitignore