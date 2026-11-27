import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /api/categories', () => {
  it('returns category names and numeric counts', async () => {
    const response = await request(app).get('/api/categories');
    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body.every(c => typeof c.name === 'string' && typeof c.count === 'number')).toBe(true);
  });
  it('category totals equal catalog length', async () => {
    const categories = (await request(app).get('/api/categories')).body;
    const products = (await request(app).get('/api/products')).body;
    expect(categories.reduce((sum, c) => sum + c.count, 0)).toBe(products.length);
  });
});
