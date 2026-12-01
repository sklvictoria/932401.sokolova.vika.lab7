const express = require('express');
const cors = require('cors');
const productsService = require('./productsService');

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json()); 
app.use(express.static('public')); 

// 1. GET /api/products (с фильтрацией по цене)
app.get('/api/products', async (req, res) => {
    try {
        const { minPrice, maxPrice } = req.query;
        const products = await productsService.getAll({ minPrice, maxPrice });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. POST /api/products (Добавление товара)
app.post('/api/products', async (req, res) => {
    try {
        const { name, price, stock } = req.body;
        
        // Валидация 
        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        if (isNaN(price) || isNaN(stock) || price < 0 || stock < 0) {
            return res.status(400).json({ error: 'Price and Stock must be valid non-negative numbers' });
        }

        const newProduct = await productsService.create({ name, price, stock });
        res.status(201).json(newProduct);
    } catch (error) {
        // Обработка ошибки уникальности имени (код 409 Conflict)
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Product with this name already exists' });
        }
        res.status(500).json({ error: error.message });
    }
});

// 3. PATCH /api/products/:id (Обновление ТОЛЬКО stock)
app.patch('/api/products/:id', async (req, res) => {
    try {
        const { stock } = req.body;
        if (stock === undefined || isNaN(stock) || stock < 0) {
            return res.status(400).json({ error: 'Valid non-negative stock value is required' });
        }

        const result = await productsService.updateStock(req.params.id, stock);
        res.json(result);
    } catch (error) {
        const status = error.statusCode || 500;
        res.status(status).json({ error: error.message });
    }
});

// 4. DELETE /api/products/:id (Удаление)
app.delete('/api/products/:id', async (req, res) => {
    try {
        const result = await productsService.delete(req.params.id);
        res.json(result);
    } catch (error) {
        const status = error.statusCode || 500;
        res.status(status).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`RoomStore server running on http://localhost:${PORT}`);
});