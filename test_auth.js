const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');
const authRoutes = require('./src/routes/authRoutes');

let mongoServer;
let app;

async function runAuthTests() {
    console.log('--- STARTING AUTH API AUTOMATED TEST SUITE ---');

    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log('Connected to in-memory MongoDB');

    app = express();
    app.use(cors({ origin: true, credentials: true }));
    app.use(express.json());
    app.use(cookieParser());
    app.use('/auth', authRoutes);
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.get('/health', (req, res) => res.json({ status: 'OK' }));

    let successCount = 0;
    let failCount = 0;

    function assert(condition, message) {
        if (condition) {
            console.log(`PASSED: ${message}`);
            successCount++;
        } else {
            console.error(`FAILED: ${message}`);
            failCount++;
        }
    }

    try {
        // Test 1: Register validation failure
        const resVal = await request(app)
            .post('/auth/register')
            .send({ name: '', email: 'invalid-email', password: '123' });

        assert(resVal.status === 400, 'Register with invalid input returns HTTP 400');
        assert(Array.isArray(resVal.body.errors), 'Register validation errors array returned');

        // Test 2: Successful user registration
        const resReg = await request(app)
            .post('/auth/register')
            .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });

        assert(resReg.status === 201, 'Register valid user returns HTTP 201');
        assert(resReg.body.user.name === 'Test User', 'Registered user name matches');
        assert(resReg.body.user.email === 'test@example.com', 'Registered user email matches');
        assert(resReg.body.user.password === undefined, 'Password is NOT exposed in response user object');
        assert(resReg.headers['set-cookie'] && resReg.headers['set-cookie'][0].includes('jwtToken'), 'JWT cookie is set on registration');

        // Test 3: Register duplicate email
        const resDup = await request(app)
            .post('/auth/register')
            .send({ name: 'Test User 2', email: 'test@example.com', password: 'password123' });

        assert(resDup.status === 400, 'Register duplicate email returns HTTP 400');
        assert(resDup.body.message.includes('already exists'), 'Duplicate email error message correct');

        // Test 4: Login invalid password
        const resLogFail = await request(app)
            .post('/auth/login')
            .send({ email: 'test@example.com', password: 'wrongpassword' });

        assert(resLogFail.status === 400, 'Login with wrong password returns HTTP 400');
        assert(resLogFail.body.message === 'Invalid email or password', 'Wrong password error message correct');

        // Test 5: Successful user login
        const resLogSuccess = await request(app)
            .post('/auth/login')
            .send({ email: 'test@example.com', password: 'password123' });

        assert(resLogSuccess.status === 200, 'Login with correct credentials returns HTTP 200');
        assert(resLogSuccess.body.user.email === 'test@example.com', 'Logged in user email matches');
        assert(resLogSuccess.headers['set-cookie'] && resLogSuccess.headers['set-cookie'][0].includes('jwtToken'), 'JWT cookie is set on login');

        // Test 6: Swagger Docs route
        const resDocs = await request(app).get('/api-docs/');
        assert(resDocs.status === 200 || resDocs.status === 301, 'Swagger documentation endpoint responds with HTTP 200/301');

        // Test 7: Logout user and clear cookie
        const resLogout = await request(app).post('/auth/logout');
        assert(resLogout.status === 200, 'Logout returns HTTP 200');
        assert(resLogout.body.message === 'Logged out successfully', 'Logout response message is correct');
        assert(resLogout.headers['set-cookie'] && resLogout.headers['set-cookie'][0].includes('jwtToken=;'), 'JWT cookie cleared on logout');

    } catch (err) {
        console.error('Test execution exception:', err);
        failCount++;
    } finally {
        await mongoose.disconnect();
        await mongoServer.stop();
        console.log(`\n--- TEST SUMMARY: ${successCount} PASSED, ${failCount} FAILED ---`);
        process.exit(failCount === 0 ? 0 : 1);
    }
}

runAuthTests();
