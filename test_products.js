const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');

let mongoServer;
let app;
let authCookie;
let createdProductId;

async function runProductTests() {
    console.log('--- STARTING PRODUCT API AUTOMATED TEST SUITE ---');

    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log('Connected to in-memory MongoDB');

    app = express();
    app.use(cors({ origin: true, credentials: true }));
    app.use(express.json());
    app.use(cookieParser());
    app.use('/auth', authRoutes);
    app.use('/products', productRoutes);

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
        // Test 1: Unauthorized access without cookie/token
        const resUnauth = await request(app).get('/products');
        assert(resUnauth.status === 401, 'Unauthenticated GET /products returns HTTP 401');

        // Test 2: Register user and get authentication cookie
        const resReg = await request(app)
            .post('/auth/register')
            .send({ name: 'Product Tester', email: 'tester@example.com', password: 'password123' });

        assert(resReg.status === 201, 'User registered successfully');
        authCookie = resReg.headers['set-cookie'];
        assert(authCookie && authCookie.length > 0, 'Auth cookie obtained');

        // Test 3: Add products
        const now = new Date();
        const in5Days = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
        const in40Days = new Date(now.getTime() + 40 * 24 * 60 * 60 * 1000);

        const resCreate1 = await request(app)
            .post('/products')
            .set('Cookie', authCookie)
            .send({
                title: 'Whole Milk 1L',
                upcCode: '012345678905',
                amount: 2,
                expiryDate: in5Days.toISOString(),
                category: 'Dairy',
                notes: 'Keep cold'
            });

        assert(resCreate1.status === 201, 'Add product 1 (Milk) returns HTTP 201');
        assert(resCreate1.body.product.title === 'Whole Milk 1L', 'Product title matches');
        createdProductId = resCreate1.body.product._id;

        const resCreate2 = await request(app)
            .post('/products')
            .set('Cookie', authCookie)
            .send({
                title: 'Cheddar Cheese 200g',
                upcCode: '098765432109',
                amount: 1,
                expiryDate: in40Days.toISOString(),
                category: 'Dairy'
            });

        assert(resCreate2.status === 201, 'Add product 2 (Cheese) returns HTTP 201');

        // Test 4: Get products list (paginated, soonest expiry date first)
        const resList = await request(app)
            .get('/products')
            .set('Cookie', authCookie);

        assert(resList.status === 200, 'GET /products returns HTTP 200');
        assert(resList.body.products.length === 2, 'Returns 2 products');
        assert(resList.body.products[0].title === 'Whole Milk 1L', 'Soonest expiring product (Milk) is first');
        assert(resList.body.pagination.totalProducts === 2, 'Total products pagination count is 2');
        assert(resList.body.pagination.limit === 20, 'Default page limit is 20');

        // Test 5: Search products by title regex
        const resSearch = await request(app)
            .get('/products?search=Milk')
            .set('Cookie', authCookie);

        assert(resSearch.status === 200, 'Search by title returns HTTP 200');
        assert(resSearch.body.products.length === 1, 'Search query "Milk" returns 1 result');
        assert(resSearch.body.products[0].title === 'Whole Milk 1L', 'Matched search result is Milk');

        // Test 6: Search products by UPC code
        const resUpcSearch = await request(app)
            .get('/products?search=098765432109')
            .set('Cookie', authCookie);

        assert(resUpcSearch.status === 200, 'Search by UPC code returns HTTP 200');
        assert(resUpcSearch.body.products.length === 1, 'UPC search returns 1 result');
        assert(resUpcSearch.body.products[0].title === 'Cheddar Cheese 200g', 'Matched UPC search result is Cheese');

        // Test 7: Expiry date range filter (within 1 month)
        const resFilter = await request(app)
            .get('/products?expiringInMonths=1')
            .set('Cookie', authCookie);

        assert(resFilter.status === 200, 'Filter expiring within 1 month returns HTTP 200');
        assert(resFilter.body.products.length === 1, 'Filter expiring within 1 month returns only Milk (5 days)');

        // Test 8: Get product by ID
        const resGetById = await request(app)
            .get(`/products/${createdProductId}`)
            .set('Cookie', authCookie);

        assert(resGetById.status === 200, 'GET /products/:id returns HTTP 200');
        assert(resGetById.body.product._id === createdProductId, 'Product ID matches');

        // Test 9: Update product
        const resUpdate = await request(app)
            .put(`/products/${createdProductId}`)
            .set('Cookie', authCookie)
            .send({ amount: 5, notes: 'Updated notes' });

        assert(resUpdate.status === 200, 'PUT /products/:id returns HTTP 200');
        assert(resUpdate.body.product.amount === 5, 'Updated amount is 5');
        assert(resUpdate.body.product.notes === 'Updated notes', 'Updated notes match');

        // Test 10: Delete product
        const resDelete = await request(app)
            .delete(`/products/${createdProductId}`)
            .set('Cookie', authCookie);

        assert(resDelete.status === 200, 'DELETE /products/:id returns HTTP 200');

        const resCheckDeleted = await request(app)
            .get(`/products/${createdProductId}`)
            .set('Cookie', authCookie);

        assert(resCheckDeleted.status === 404, 'Deleted product no longer found (HTTP 404)');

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

runProductTests();
