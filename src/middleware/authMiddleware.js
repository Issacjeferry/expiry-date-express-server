const jwt = require('jsonwebtoken');

const authMiddleware = {
    protect: async (request, response, next) => {
        try {
            const token = request.cookies?.jwtToken || (request.headers.authorization && request.headers.authorization.startsWith('Bearer') ? request.headers.authorization.split(' ')[1] : null);

            if (!token) {
                return response.status(401).json({
                    message: 'Unauthorized access'
                });
            }

            try {
                const user = jwt.verify(token, process.env.JWT_SECRET || 'default_jwt_secret');
                request.user = user;
                next();
            } catch (error) {
                return response.status(401).json({
                    message: 'Unauthorized access'
                });
            }

        } catch (error) {
            console.error(error);
            response.status(500).json({
                message: 'Internal server error'
            });
        }
    },
};

module.exports = authMiddleware;
