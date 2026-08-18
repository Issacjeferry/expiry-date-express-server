const { body } = require('express-validator');

const createProductValidators = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Product title is required'),
    body('expiryDate')
        .notEmpty()
        .withMessage('Expiry date is required')
        .isISO8601()
        .withMessage('Expiry date must be a valid date'),
    body('amount')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Amount must be an integer greater than or equal to 1')
];

const updateProductValidators = [
    body('title')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Product title cannot be empty'),
    body('expiryDate')
        .optional()
        .isISO8601()
        .withMessage('Expiry date must be a valid date'),
    body('amount')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Amount must be an integer greater than or equal to 1')
];

module.exports = {
    createProductValidators,
    updateProductValidators
};
