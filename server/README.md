# Backend API для Simple Brown Box

## Установка

1. Установите зависимости:
```bash
npm install
```

2. Запустите сервер:
```bash
npm start
```

Для разработки с автоперезагрузкой:
```bash
npm run dev
```

Сервер будет доступен по адресу: http://localhost:3000

## API Endpoints

### Регистрация
- **POST** `/api/register`
  - Body: `{ "name": "string", "email": "string", "password": "string" }`

### Вход
- **POST** `/api/login`
  - Body: `{ "email": "string", "password": "string" }`

### Подарки (CRUD)

- **GET** `/api/gifts` - Получить все подарки
- **GET** `/api/gifts/:id` - Получить один подарок
- **POST** `/api/gifts` - Создать подарок (требуется авторизация)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "title": "string", "description": "string", "price": number, "image": "string", "items": [] }`
- **PUT** `/api/gifts/:id` - Обновить подарок (только автор)
  - Headers: `Authorization: Bearer <token>`
- **DELETE** `/api/gifts/:id` - Удалить подарок (только автор)
  - Headers: `Authorization: Bearer <token>`

## База данных

Используется SQLite. База данных создается автоматически при первом запуске в файле `database.db`.

### Схема базы данных

**users:**
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- email (TEXT UNIQUE)
- password (TEXT - хешированный)
- created_at (DATETIME)

**gifts:**
- id (INTEGER PRIMARY KEY)
- title (TEXT)
- description (TEXT)
- price (INTEGER)
- image (TEXT)
- items (TEXT - JSON)
- user_id (INTEGER - FOREIGN KEY)
- created_at (DATETIME)

