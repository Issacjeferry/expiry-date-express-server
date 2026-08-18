const { validationResult } = require('express-validator');
const authService = require('../services/authService');

const authController = {
    register: async (request, response) => {
        const errors = validationResult(request);
        if (!errors.isEmpty()) {
            return response.status(400).json({
                errors: errors.array()
            });
        }

        try {
            const { name, email, password } = request.body;
            const { user, token } = await authService.registerUser({ name, email, password });

            response.cookie('jwtToken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                domain: 'localhost',
                path: '/'
            });

            return response.status(201).json({
                message: 'User registered successfully',
                user: user
            });
        } catch (error) {
            return response.status(error.statusCode || 500).json({
                message: error.message || 'Server error during registration'
            });
        }
    },

    login: async (request, response) => {
        const errors = validationResult(request);
        if (!errors.isEmpty()) {
            return response.status(400).json({
                errors: errors.array()
            });
        }

        try {
            const { email, password } = request.body;
            const { user, token } = await authService.loginUser({ email, password });

            response.cookie('jwtToken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                domain: 'localhost',
                path: '/'
            });

            return response.status(200).json({
                message: 'User authenticated',
                user: user
            });
        } catch (error) {
            return response.status(error.statusCode || 400).json({
                message: error.message || 'Invalid email or password'
            });
        }
    },

    logout: async (request, response) => {
        try {
            response.clearCookie('jwtToken', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                domain: 'localhost',
                path: '/'
            });

            return response.status(200).json({
                message: 'Logged out successfully'
            });
        } catch (error) {
            return response.status(500).json({
                message: 'Server error during logout'
            });
        }
    }
};

module.exports = authController;
