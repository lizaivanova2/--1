const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Инициализация базы данных
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// Создание таблиц
db.serialize(() => {
    // Таблица пользователей
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Таблица подарков
    db.run(`CREATE TABLE IF NOT EXISTS gifts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        price INTEGER NOT NULL,
        image TEXT,
        items TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        user_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
});

// Middleware для проверки токена
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Токен не предоставлен' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Недействительный токен' });
        }
        req.user = user;
        next();
    });
};

// Регистрация
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Все поля обязательны' });
        }

        // Проверка существования пользователя
        db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
            if (err) {
                return res.status(500).json({ message: 'Ошибка сервера' });
            }

            if (user) {
                return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
            }

            // Хеширование пароля
            const hashedPassword = await bcrypt.hash(password, 10);

            // Создание пользователя
            db.run(
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                [name, email, hashedPassword],
                function(err) {
                    if (err) {
                        return res.status(500).json({ message: 'Ошибка при создании пользователя' });
                    }

                    const token = jwt.sign(
                        { id: this.lastID, email },
                        JWT_SECRET,
                        { expiresIn: '24h' }
                    );

                    res.status(201).json({
                        message: 'Пользователь успешно зарегистрирован',
                        token,
                        user: { id: this.lastID, name, email }
                    });
                }
            );
        });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

// Вход
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email и пароль обязательны' });
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) {
            return res.status(500).json({ message: 'Ошибка сервера' });
        }

        if (!user) {
            return res.status(401).json({ message: 'Неверный email или пароль' });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ message: 'Неверный email или пароль' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Вход выполнен успешно',
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });
    });
});

// Получить все подарки
app.get('/api/gifts', (req, res) => {
    db.all('SELECT * FROM gifts ORDER BY created_at DESC', [], (err, gifts) => {
        if (err) {
            return res.status(500).json({ message: 'Ошибка при получении подарков' });
        }
        res.json(gifts);
    });
});

// Получить один подарок
app.get('/api/gifts/:id', (req, res) => {
    const { id } = req.params;

    db.get('SELECT * FROM gifts WHERE id = ?', [id], (err, gift) => {
        if (err) {
            return res.status(500).json({ message: 'Ошибка при получении подарка' });
        }

        if (!gift) {
            return res.status(404).json({ message: 'Подарок не найден' });
        }

        res.json(gift);
    });
});

// Создать подарок (только для авторизованных)
app.post('/api/gifts', authenticateToken, (req, res) => {
    const { title, description, price, image, items } = req.body;
    const userId = req.user.id;

    if (!title || !price) {
        return res.status(400).json({ message: 'Название и цена обязательны' });
    }

    const itemsJson = JSON.stringify(items || []);

    db.run(
        'INSERT INTO gifts (title, description, price, image, items, user_id) VALUES (?, ?, ?, ?, ?, ?)',
        [title, description, price, image, itemsJson, userId],
        function(err) {
            if (err) {
                return res.status(500).json({ message: 'Ошибка при создании подарка' });
            }

            res.status(201).json({
                message: 'Подарок успешно создан',
                id: this.lastID
            });
        }
    );
});

// Обновить подарок (только автор)
app.put('/api/gifts/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { title, description, price, image, items } = req.body;
    const userId = req.user.id;

    // Проверка прав доступа
    db.get('SELECT * FROM gifts WHERE id = ?', [id], (err, gift) => {
        if (err) {
            return res.status(500).json({ message: 'Ошибка сервера' });
        }

        if (!gift) {
            return res.status(404).json({ message: 'Подарок не найден' });
        }

        if (gift.user_id !== userId) {
            return res.status(403).json({ message: 'Нет прав на редактирование этого подарка' });
        }

        const itemsJson = JSON.stringify(items || gift.items);

        db.run(
            'UPDATE gifts SET title = ?, description = ?, price = ?, image = ?, items = ? WHERE id = ?',
            [title || gift.title, description || gift.description, price || gift.price, image || gift.image, itemsJson, id],
            (err) => {
                if (err) {
                    return res.status(500).json({ message: 'Ошибка при обновлении подарка' });
                }

                res.json({ message: 'Подарок успешно обновлен' });
            }
        );
    });
});

// Удалить подарок (только автор)
app.delete('/api/gifts/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    // Проверка прав доступа
    db.get('SELECT * FROM gifts WHERE id = ?', [id], (err, gift) => {
        if (err) {
            return res.status(500).json({ message: 'Ошибка сервера' });
        }

        if (!gift) {
            return res.status(404).json({ message: 'Подарок не найден' });
        }

        if (gift.user_id !== userId) {
            return res.status(403).json({ message: 'Нет прав на удаление этого подарка' });
        }

        db.run('DELETE FROM gifts WHERE id = ?', [id], (err) => {
            if (err) {
                return res.status(500).json({ message: 'Ошибка при удалении подарка' });
            }

            res.json({ message: 'Подарок успешно удален' });
        });
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});

// Закрытие базы данных при завершении
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('База данных закрыта.');
        process.exit(0);
    });
});

