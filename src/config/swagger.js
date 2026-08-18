const swaggerJSDoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Expiry Date Manager API Documentation',
            version: '1.0.0',
            description: 'REST API documentation for Expiry Date Manager Express Server',
        },
        servers: [
            {
                url: 'http://localhost:5001',
                description: 'Development Server',
            },
        ],
        components: {
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string', example: '60d0fe4f5311236168a109ca' },
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                RegisterRequest: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'secret123' },
                    },
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'secret123' },
                    },
                },
                AuthSuccessResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', example: 'User registered successfully / User authenticated' },
                        user: { $ref: '#/components/schemas/User' },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', example: 'Invalid email or password / User already exists' },
                    },
                },
                Product: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string', example: '60d0fe4f5311236168a109cb' },
                        userId: { type: 'string', example: '60d0fe4f5311236168a109ca' },
                        title: { type: 'string', example: 'Whole Milk 1L' },
                        upcCode: { type: 'string', example: '012345678905' },
                        amount: { type: 'number', example: 2 },
                        expiryDate: { type: 'string', format: 'date-time', example: '2026-09-01T00:00:00.000Z' },
                        category: { type: 'string', example: 'Dairy' },
                        notes: { type: 'string', example: 'Keep refrigerated' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                CreateProductRequest: {
                    type: 'object',
                    required: ['title', 'expiryDate'],
                    properties: {
                        title: { type: 'string', example: 'Whole Milk 1L' },
                        upcCode: { type: 'string', example: '012345678905' },
                        amount: { type: 'number', example: 2 },
                        expiryDate: { type: 'string', format: 'date', example: '2026-09-01' },
                        category: { type: 'string', example: 'Dairy' },
                        notes: { type: 'string', example: 'Keep refrigerated' },
                    },
                },
                UpdateProductRequest: {
                    type: 'object',
                    properties: {
                        title: { type: 'string', example: 'Whole Milk 1.5L' },
                        upcCode: { type: 'string', example: '012345678905' },
                        amount: { type: 'number', example: 3 },
                        expiryDate: { type: 'string', format: 'date', example: '2026-09-10' },
                        category: { type: 'string', example: 'Dairy' },
                        notes: { type: 'string', example: 'Updated notes' },
                    },
                },
                ProductResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', example: 'Product created successfully' },
                        product: { $ref: '#/components/schemas/Product' },
                    },
                },
                PaginatedProductsResponse: {
                    type: 'object',
                    properties: {
                        products: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Product' },
                        },
                        pagination: {
                            type: 'object',
                            properties: {
                                currentPage: { type: 'integer', example: 1 },
                                totalPages: { type: 'integer', example: 5 },
                                totalProducts: { type: 'integer', example: 95 },
                                limit: { type: 'integer', example: 20 },
                            },
                        },
                    },
                },
            },
        },
    },
    apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
