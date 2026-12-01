const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./store.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products ( 
        id INTEGER PRIMARY KEY AUTOINCREMENT, 
        name TEXT NOT NULL UNIQUE, 
        price REAL NOT NULL, 
        stock INTEGER NOT NULL DEFAULT 0 
    )`);

    // Добавляем начальные товары 
    const stmt = db.prepare("INSERT OR IGNORE INTO products (name, price, stock) VALUES (?, ?, ?)");
    
    const initialProducts = [
        ["Cloud Seat", 249, 5],
        ["Arc Lamp", 129, 12],
        ["Pebble Table", 159, 8],
        ["Ocean Vase", 85, 20],
        ["Velvet Box", 45, 15],
        ["Aroma Set", 32, 30],
        ["Morning Cup", 18, 50],
        ["Time Keeper", 110, 7]
    ];

    initialProducts.forEach(p => stmt.run(p[0], p[1], p[2]));
    stmt.finalize();
});

module.exports = db;