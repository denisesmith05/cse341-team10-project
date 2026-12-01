
import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /api/trips', () => {
    test('returns a successful JSON response with an array of trips', async () => {
        const response = await request(app).get('/api/trips');

        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toContain('application/json');
        expect(response.body).toBeInstanceOf(Array);
    });

    test('returns a specific trip by id', async () => {
        const response = await request(app).get('/api/trips/alpine-panorama');

        expect(response.status).toBe(200);
        expect(response.body).toEqual(
            expect.objectContaining({
                id: 'alpine-panorama',
            })
        );
    });

    test('returns 404 when the trip does not exist', async () => {
        const response = await request(app).get('/api/trips/nonexistent-trip');

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
            message: 'Trip not found.',
        });
    });
});

describe('GET /api/trips/:id/schedules', () => {
    test('returns active schedules for a trip', async () => {
        const response = await request(app)
            .get('/api/trips/alpine-panorama/schedules');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
        expect(response.body.every((schedule) => schedule.status)).toBe(true);
    });

    test('returns schedules for an operating month', async () => {
        const response = await request(app)
            .get('/api/trips/alpine-panorama/schedules?month=4');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
    });

    test('returns no schedules when the trip does not operate that month', async () => {
        const response = await request(app)
            .get('/api/trips/alpine-panorama/schedules?month=12');

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    test('rejects invalid month values', async () => {
        const response = await request(app)
            .get('/api/trips/alpine-panorama/schedules?month=13');

        expect(response.status).toBe(400);
    });
});
