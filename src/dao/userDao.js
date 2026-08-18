const User = require('../models/userModel');

const userDao = {
    findByEmail: async (email) => {
        const user = await User.findOne({ email });
        return user;
    },
    createUser: async (userData) => {
        const user = new User(userData);
        return await user.save();
    },
    findById: async (id) => {
        return await User.findById(id).select('-password');
    }
};

module.exports = userDao;
