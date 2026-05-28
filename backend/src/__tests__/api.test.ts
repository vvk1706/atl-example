import request from 'supertest';
import app from '../index';
import pool from '../config/database';

describe('API Endpoints', () => {
  afterAll(async () => {
    await pool.end();
  });

  describe('Health Check', () => {
    it('GET /health should return 200', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ok');
    });
  });

  describe('Conversations API', () => {
    let conversationId: string;

    it('POST /api/conversations should create a conversation', async () => {
      const response = await request(app)
        .post('/api/conversations')
        .send({
          userId: 'test-user',
          title: 'Test Conversation',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.userId).toBe('test-user');
      expect(response.body.title).toBe('Test Conversation');
      conversationId = response.body.id;
    });

    it('GET /api/conversations should list conversations', async () => {
      const response = await request(app).get('/api/conversations');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('GET /api/conversations/:id should get conversation details', async () => {
      const response = await request(app).get(`/api/conversations/${conversationId}`);
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(conversationId);
    });

    it('DELETE /api/conversations/:id should delete conversation', async () => {
      const response = await request(app).delete(`/api/conversations/${conversationId}`);
      expect(response.status).toBe(204);
    });
  });

  describe('Pricing API', () => {
    it('GET /api/pricing/models should return pricing', async () => {
      const response = await request(app).get('/api/pricing/models');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Analytics API', () => {
    it('GET /api/analytics/overview should return overview', async () => {
      const response = await request(app).get('/api/analytics/overview');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('totalConversations');
      expect(response.body).toHaveProperty('totalMessages');
      expect(response.body).toHaveProperty('totalCost');
    });

    it('GET /api/analytics/models should return model analytics', async () => {
      const response = await request(app).get('/api/analytics/models');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('models');
      expect(Array.isArray(response.body.models)).toBe(true);
    });
  });
});

// Made with Bob
