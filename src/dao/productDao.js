const Product = require('../models/productModel');

const productDao = {
    createProduct: async (productData) => {
        const product = new Product(productData);
        return await product.save();
    },

    getProducts: async ({ queryFilter, page = 1, limit = 20, sort = { expiryDate: 1 } }) => {
        const skip = (page - 1) * limit;
        const products = await Product.find(queryFilter)
            .sort(sort)
            .skip(skip)
            .limit(limit);
        return products;
    },

    countProducts: async (queryFilter) => {
        return await Product.countDocuments(queryFilter);
    },

    getProductById: async (id, userId) => {
        return await Product.findOne({ _id: id, userId });
    },

    updateProduct: async (id, userId, updateData) => {
        return await Product.findOneAndUpdate(
            { _id: id, userId },
            { $set: updateData },
            { new: true, runValidators: true }
        );
    },

    deleteProduct: async (id, userId) => {
        return await Product.findOneAndDelete({ _id: id, userId });
    }
};

module.exports = productDao;
