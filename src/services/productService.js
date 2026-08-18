const productDao = require('../dao/productDao');

const productService = {
    addProduct: async ({ userId, title, upcCode, amount, expiryDate, category, notes }) => {
        const productData = {
            userId,
            title,
            upcCode: upcCode || '',
            amount: amount ? Number(amount) : 1,
            expiryDate: new Date(expiryDate),
            category: category || 'General',
            notes: notes || ''
        };

        return await productDao.createProduct(productData);
    },

    getProductsList: async ({ userId, page = 1, limit = 20, search, expiringInMonths, startDate, endDate, category }) => {
        const parsedPage = Math.max(1, parseInt(page, 10) || 1);
        const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20)); // Enforce default 20 max limit logic

        const queryFilter = { userId };

        // Search by title or UPC code
        if (search && search.trim() !== '') {
            const cleanSearch = search.trim();
            queryFilter.$or = [
                { title: { $regex: cleanSearch, $options: 'i' } },
                { upcCode: { $regex: cleanSearch, $options: 'i' } }
            ];
        }

        // Category filter
        if (category && category.trim() !== '') {
            queryFilter.category = category.trim();
        }

        // Expiry Date Range Filters
        if (expiringInMonths) {
            const now = new Date();
            const futureDate = new Date();
            futureDate.setMonth(futureDate.getMonth() + parseInt(expiringInMonths, 10));
            queryFilter.expiryDate = { $gte: now, $lte: futureDate };
        } else if (startDate || endDate) {
            queryFilter.expiryDate = {};
            if (startDate) queryFilter.expiryDate.$gte = new Date(startDate);
            if (endDate) queryFilter.expiryDate.$lte = new Date(endDate);
        }

        const products = await productDao.getProducts({
            queryFilter,
            page: parsedPage,
            limit: parsedLimit,
            sort: { expiryDate: 1 } // Soonest expiring products first
        });

        const totalProducts = await productDao.countProducts(queryFilter);
        const totalPages = Math.ceil(totalProducts / parsedLimit) || 1;

        return {
            products,
            pagination: {
                currentPage: parsedPage,
                totalPages,
                totalProducts,
                limit: parsedLimit
            }
        };
    },

    getProductById: async ({ id, userId }) => {
        const product = await productDao.getProductById(id, userId);
        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return product;
    },

    updateProduct: async ({ id, userId, updateData }) => {
        const existing = await productDao.getProductById(id, userId);
        if (!existing) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }

        if (updateData.expiryDate) {
            updateData.expiryDate = new Date(updateData.expiryDate);
        }
        if (updateData.amount) {
            updateData.amount = Number(updateData.amount);
        }

        return await productDao.updateProduct(id, userId, updateData);
    },

    deleteProduct: async ({ id, userId }) => {
        const deleted = await productDao.deleteProduct(id, userId);
        if (!deleted) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return { message: 'Product deleted successfully' };
    }
};

module.exports = productService;
