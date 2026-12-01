const db = require('./database');

// Вспомогательные функции для работы с БД через Promises
const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
    });
});

const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
    });
});

const productsService = {
    // Чтение (с фильтрацией)
    getAll: async (filters = {}) => {
        let query = 'SELECT * FROM products';
        const params = [];
        
        if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            query += ' WHERE price BETWEEN ? AND ?';
            params.push(filters.minPrice || 0);
            params.push(filters.maxPrice || 999999);
        }
        
        return dbAll(query, params);
    },

    // Создание
    create: async (data) => {
        const { name, price, stock } = data;
        const sql = 'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)';
        const result = await dbRun(sql, [name, price, stock]);
        return { id: result.lastID, name, price, stock };
    },

    // Обновление 
    updateStock: async (id, stock) => {
        const sql = 'UPDATE products SET stock = ? WHERE id = ?';
        const result = await dbRun(sql, [stock, id]);
        
        if (result.changes === 0) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return { message: 'Stock updated successfully' };
    },

    // Удаление
    delete: async (id) => {
        const sql = 'DELETE FROM products WHERE id = ?';
        const result = await dbRun(sql, [id]);
        
        if (result.changes === 0) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return { message: 'Product deleted successfully' };
    }
};

module.exports = productsService;