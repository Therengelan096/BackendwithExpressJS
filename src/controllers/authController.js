const { registerUser, loginUser } = require('../services/authService');

const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body || {};
        await registerUser(name, email, password);
        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};
        const token = await loginUser(email, password);
        return res.json({ token });
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
};

module.exports = {
    register,
    login
};