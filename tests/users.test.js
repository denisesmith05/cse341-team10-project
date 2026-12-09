import { beforeEach, describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { createUser } from '../src/models/users.js';
import Role from '../src/models/schemas/roles.js';

let customer;
let admin;
let otherCustomer;

const createAccount = async (roleId, details) => {
    return createUser({
        name: details.name,
        username: details.username,
        email: details.email,
        password: 'password123',
        role: roleId,
    });
};

const login = async (email) => {
    const agent = request.agent(app);
    await agent
        .post('/login')
        .send({ email, password: 'password123' })
        .expect(302);
    return agent;
};

beforeEach(async () => {
    const customerRole = await Role.create({ name: 'customer' });
    const adminRole = await Role.create({ name: 'admin' });

    customer = await createAccount(customerRole._id, {
        name: 'Casey Customer',
        username: 'casey',
        email: 'casey@example.com',
    });
    admin = await createAccount(adminRole._id, {
        name: 'Alex Admin',
        username: 'alex',
        email: 'alex@example.com',
    });
    otherCustomer = await createAccount(customerRole._id, {
        name: 'Taylor Traveler',
        username: 'taylor',
        email: 'taylor@example.com',
    });
});

describe('protected user admin page', () => {
    test('redirects unauthenticated visitors to login', async () => {
        await request(app)
            .get('/user-admin')
            .expect(302)
            .expect('Location', '/login');
    });
});

describe('GET /api/users', () => {
    test('requires authentication', async () => {
        const response = await request(app).get('/api/users');

        expect(response.status).toBe(401);
    });

    test('returns only the signed-in customer account', async () => {
        const agent = await login(customer.email);
        const response = await agent.get('/api/users');

        expect(response.status).toBe(200);
        expect(response.body).toEqual([
            expect.objectContaining({
                id: customer._id.toString(),
                name: customer.name,
                role: 'customer',
            }),
        ]);
        expect(JSON.stringify(response.body)).not.toContain('passwordHash');
    });

    test('returns all accounts to an admin', async () => {
        const agent = await login(admin.email);
        const response = await agent.get('/api/users');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(3);
        expect(response.body.map((user) => user.id)).toContain(
            otherCustomer._id.toString()
        );
    });
});

describe('PATCH /api/users/:id', () => {
    test('allows users to update their own profile but not their role', async () => {
        const agent = await login(customer.email);

        const response = await agent
            .patch(`/api/users/${customer._id}`)
            .send({ name: 'Casey Updated' });

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            id: customer._id.toString(),
            name: 'Casey Updated',
            role: 'customer',
        });

        const roleChange = await agent
            .patch(`/api/users/${customer._id}`)
            .send({ role: 'admin' });
        expect(roleChange.status).toBe(400);
    });

    test('allows admins to update other users and rejects unauthorized changes', async () => {
        const customerAgent = await login(customer.email);
        const denied = await customerAgent
            .patch(`/api/users/${otherCustomer._id}`)
            .send({ name: 'Not Allowed' });
        expect(denied.status).toBe(403);

        const adminAgent = await login(admin.email);
        const updated = await adminAgent
            .patch(`/api/users/${otherCustomer._id}`)
            .send({ username: 'taylor_updated' });
        expect(updated.status).toBe(200);
        expect(updated.body.username).toBe('taylor_updated');
    });
});

describe('DELETE /api/users/:id', () => {
    test('allows users to delete their own account and ends their session', async () => {
        const agent = await login(customer.email);
        const response = await agent.delete(`/api/users/${customer._id}`);

        expect(response.status).toBe(200);
        expect(response.body.deletedSelf).toBe(true);
        expect((await agent.get('/api/users')).status).toBe(401);
    });

    test('allows admins to delete another user', async () => {
        const agent = await login(admin.email);
        const response = await agent.delete(`/api/users/${otherCustomer._id}`);

        expect(response.status).toBe(200);
        expect(response.body.deletedSelf).toBe(false);
        expect((await agent.get('/api/users')).body).toHaveLength(2);
    });

    test('does not allow a customer to delete another account', async () => {
        const agent = await login(customer.email);
        const response = await agent.delete(`/api/users/${otherCustomer._id}`);

        expect(response.status).toBe(403);
    });
});
