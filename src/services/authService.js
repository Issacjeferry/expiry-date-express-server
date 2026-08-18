const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userDao = require('../dao/userDao');

const authService = {
    registerUser: async ({ name, email, password }) => {
        const existingUser = await userDao.findByEmail(email);
        if (existingUser) {
            const error = new Error('User already exists with this email');
            error.statusCode = 400;
            throw error;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await userDao.createUser({
            name,
            email,
            password: hashedPassword
        });

        const token = jwt.sign(
            {
                _id: user._id,
                name: user.name,
                email: user.email
            },
            process.env.JWT_SECRET || 'default_jwt_secret',
            { expiresIn: '1h' }
        );

        // Sanitize response object by omitting password
        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt
        };

        return { user: userResponse, token };
    },

    loginUser: async ({ email, password }) => {
        const user = await userDao.findByEmail(email);
        if (!user) {
            const error = new Error('Invalid email or password');
            error.statusCode = 400;
            throw error;
        }

        const isPasswordMatched = await bcrypt.compare(password, user.password);
        if (!isPasswordMatched) {
            const error = new Error('Invalid email or password');
            error.statusCode = 400;
            throw error;
        }

        const token = jwt.sign(
            {
                _id: user._id,
                name: user.name,
                email: user.email
            },
            process.env.JWT_SECRET || 'default_jwt_secret',
            { expiresIn: '1h' }
        );

        const userResponse = {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt
        };

        return { user: userResponse, token };
    }
};

module.exports = authService;
