const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    upcCode: {
        type: String,
        trim: true,
        default: ''
    },
    amount: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    expiryDate: {
        type: Date,
        required: true
    },
    category: {
        type: String,
        trim: true,
        default: 'General'
    },
    notes: {
        type: String,
        trim: true,
        default: ''
    }
}, {
    timestamps: true
});

// Compound indexes for optimal dashboard pagination, date range filtering, and UPC code searching
productSchema.index({ userId: 1, expiryDate: 1 });
productSchema.index({ userId: 1, upcCode: 1 });

module.exports = mongoose.model('Product', productSchema);
