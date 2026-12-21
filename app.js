require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
console.log(PORT);

app.get('/', (req, res) => {
    res.send(`
    <h1> Curso Express.js V5</h1>
    <p> This is a simple Express.js application.</p>
    <p> Running on port ${PORT}</p>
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

app.listen(PORT, () => {
    console.log(`Server: http://localhost:${PORT}`);
});