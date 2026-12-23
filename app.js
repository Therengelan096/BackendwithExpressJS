require('dotenv').config();
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const bodyParser = require('body-parser');

const fs = require('fs');
const path = require('path');
const LoggerMiddleware = require('./src/middlewares/logger');
const errorHandler = require('./src/middlewares/errorHandler');
const { validateUser } = require('./src/utils/validations');
const authenticateToken = require('./src/middlewares/auth');

const usersFilePath = path.join(__dirname, 'users.json');

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(LoggerMiddleware);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
console.log(PORT);

app.get('/', (req, res) => {
    res.send(`
    <h1>Express.js V5 Course</h1>
    <p>This is a simple Express.js application.</p>
    <p>Running on port ${PORT}</p>
  `);
});

app.get('/users/:id', (req, res) => {
    const userId = req.params.id;
    res.send(`User ID: ${userId}`);
});

app.get('/search', (req, res) => {
    const terms = req.query.terms || 'Unknown';
    const category = req.query.category || 'All';

    res.send(`
        <h2>Search Results</h2>
        <p>Terms: ${terms}</p>
        <p>Category: ${category}</p>
    `);
});

app.post('/form', (req, res) => {
    const name = req.body.name || 'Anonymous';
    const email = req.body.email || 'No email provided';

    res.json({
        message: 'Form submitted successfully',
        data: {
            name,
            email
        }
    });
});

app.post('/api/data', (req, res) => {
    const data = req.body;

    if (!data || Object.keys(data).length === 0) {
        return res.status(400).json({ error: 'No data provided' });
    }
    res.status(200).json({
        message: 'Data received successfully',
        data
    });
});

app.get('/users', (req, res) => {
    fs.readFile(usersFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        const users = JSON.parse(data);
        res.json(users);
    });
});

app.post('/users', (req, res) => {
    const newUser = req.body;

    fs.readFile(usersFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        const users = JSON.parse(data);
        const validation = validateUser(newUser, users, { isUpdate: false });
        if (!validation.isValid) {
            return res.status(400).json({ error: validation.error });
        }
        const userToSave = {
            ...newUser,
            name: newUser.name.trim(),
            email: newUser.email.trim().toLowerCase()
        };
        users.push(userToSave);
        fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Error saving user' });
            }
            res.status(201).json(userToSave);
        });
    });
});

app.put('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const updatedData = req.body;

    if (Number.isNaN(userId)) {
        return res.status(400).json({ error: 'URL ID must be a valid number.' });
    }
    fs.readFile(usersFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        let users = JSON.parse(data);
        const existingUser = users.find(user => user.id === userId);
        if (!existingUser) {
            return res.status(404).json({ error: 'User not found.' });
        }
        const validation = validateUser(updatedData, users, {
            isUpdate: true,
            currentUserId: userId
        });
        if (!validation.isValid) {
            return res.status(400).json({ error: validation.error });
        }
        const mergedUser = {
            ...existingUser,
            ...updatedData,
            ...(updatedData.name !== undefined && { name: updatedData.name.trim() }),
            ...(updatedData.email !== undefined && { email: updatedData.email.trim().toLowerCase() })
        };
        users = users.map(user => (user.id === userId ? mergedUser : user));
        fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Error updating user' });
            }
            res.json(mergedUser);
        });
    });
});

app.delete('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);

    if (Number.isNaN(userId)) {
        return res.status(400).json({ error: 'URL ID must be a valid number.' });
    }
    fs.readFile(usersFilePath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        const users = JSON.parse(data);
        const userIndex = users.findIndex(user => user.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ error: 'User not found.' });
        }
        users.splice(userIndex, 1);
        fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Error deleting user' });
            }
            res.status(204).send();
        });
    });
});

app.get('/db-users', async (req, res, next) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });
        res.json(users);
    } catch (error) {
        next(error);
    }
});

app.get('/protected-route', authenticateToken, (req, res) => {
    res.send('This is a protected route. You have access because you provided a valid token.');
});

app.post('/register', async (req, res, next) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'name, email, and password are required.' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password: hashedPassword,
                role: 'USER'
            }
        });
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Email is already registered.' });
        }
        next(error);
    }
});

app.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body || {};
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(400).json({ error: 'Invalid email or password' });
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid email or password' });
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.json({ token });
    } catch (error) {
        next(error);
    }
});

app.listen(PORT, () => {
    console.log(`Server: http://localhost:${PORT}`);
});