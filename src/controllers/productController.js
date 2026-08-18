const { validationResult } = require('express-validator');
const productService = require('../services/productService');

const productController = {
    createProduct: async (request, response) => {
        const errors = validationResult(request);
        if (!errors.isEmpty()) {
            return response.status(400).json({ errors: errors.array() });
        }

        try {
            const userId = request.user._id;
            const { title, upcCode, amount, expiryDate, category, notes } = request.body;

            const product = await productService.addProduct({
                userId,
                title,
                upcCode,
                amount,
                expiryDate,
                category,
                notes
            });

            return response.status(201).json({
                message: 'Product created successfully',
                product
            });
        } catch (error) {
            return response.status(error.statusCode || 500).json({
                message: error.message || 'Server error creating product'
            });
        }
    },

    getProducts: async (request, response) => {
        try {
            const userId = request.user._id;
            const { page, limit, search, expiringInMonths, startDate, endDate, category } = request.query;

            const result = await productService.getProductsList({
                userId,
                page,
                limit,
                search,
                expiringInMonths,
                startDate,
                endDate,
                category
            });

            return response.status(200).json(result);
        } catch (error) {
            return response.status(error.statusCode || 500).json({
                message: error.message || 'Server error fetching products'
            });
        }
    },

    getProductById: async (request, response) => {
        try {
            const userId = request.user._id;
            const { id } = request.params;

            const product = await productService.getProductById({ id, userId });
            return response.status(200).json({ product });
        } catch (error) {
            return response.status(error.statusCode || 500).json({
                message: error.message || 'Server error fetching product'
            });
        }
    },

    updateProduct: async (request, response) => {
        const errors = validationResult(request);
        if (!errors.isEmpty()) {
            return response.status(400).json({ errors: errors.array() });
        }

        try {
            const userId = request.user._id;
            const { id } = request.params;
            const updateData = request.body;

            const updatedProduct = await productService.updateProduct({ id, userId, updateData });
            return response.status(200).json({
                message: 'Product updated successfully',
                product: updatedProduct
            });
        } catch (error) {
            return response.status(error.statusCode || 500).json({
                message: error.message || 'Server error updating product'
            });
        }
    },

    deleteProduct: async (request, response) => {
        try {
            const userId = request.user._id;
            const { id } = request.params;

            const result = await productService.deleteProduct({ id, userId });
            return response.status(200).json(result);
        } catch (error) {
            return response.status(error.statusCode || 500).json({
                message: error.message || 'Server error deleting product'
            });
        }
    }
};

module.exports = productController;
