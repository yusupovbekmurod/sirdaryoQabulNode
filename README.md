# CRUD Backend API

Node.js va MongoDB bilan yaratilgan to'liq funktsional CRUD Backend API. JWT autentifikatsiya, role-based access control va to'liq CRUD operatsiyalar.

## 🚀 Xususiyatlar

- ✅ JWT autentifikatsiya (6 oylik token)
- ✅ Bcrypt bilan parol hashlash
- ✅ Role-based access control (user, admin, superadmin)
- ✅ To'liq CRUD operatsiyalar
- ✅ MongoDB ma'lumotlar bazasi
- ✅ Validatsiya va xatoliklarni boshqarish

## 📁 Fayl strukturasi

```
backend-crud/
├── config/
│   └── database.js          # MongoDB ulanish
├── controllers/
│   ├── authController.js    # Login/Register
│   ├── userController.js    # User CRUD
│   ├── murojaatController.js # Murojaat CRUD
│   └── sohaController.js    # Soha CRUD
├── middleware/
│   └── auth.js              # JWT middleware
├── models/
│   ├── User.js              # User model
│   ├── Murojaat.js          # Murojaat model
│   └── Soha.js              # Soha model
├── routes/
│   ├── authRoutes.js        # Auth routes
│   ├── userRoutes.js        # User routes
│   ├── murojaatRoutes.js    # Murojaat routes
│   └── sohaRoutes.js        # Soha routes
├── .env                     # Environment variables
├── .gitignore
├── package.json
├── server.js                # Asosiy server fayli
└── README.md
```

## 🛠️ O'rnatish

### 1. Repositoriyani klonlash yoki yuklab olish

### 2. Dependencies o'rnatish
```bash
npm install
```

### 3. MongoDB ishga tushirish
MongoDB lokal kompyuteringizda ishlab turganligiga ishonch hosil qiling.

### 4. Environment variables sozlash
`.env` faylini tahrirlang:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crud_backend
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=180d
```

### 5. Serverni ishga tushirish
```bash
# Production
npm start

# Development (nodemon bilan)
npm run dev
```

Server ishga tushganda: `http://localhost:5000`

## 📡 API Endpoints

### 🔐 Authentication

#### Register (Ro'yxatdan o'tish)
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "phone": "+998901234567",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi",
  "data": {
    "_id": "...",
    "username": "john_doe",
    "phone": "+998901234567",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login (Tizimga kirish)
```http
POST /api/auth/login
Content-Type: application/json

{
  "phone": "+998901234567",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tizimga muvaffaqiyatli kirildi",
  "data": {
    "_id": "...",
    "username": "john_doe",
    "phone": "+998901234567",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Me (O'z ma'lumotlarini olish)
```http
GET /api/auth/me
Authorization: Bearer YOUR_TOKEN
```

### 👥 Users

#### Barcha foydalanuvchilarni olish (Admin/Superadmin)
```http
GET /api/users
Authorization: Bearer YOUR_TOKEN
```

#### Bitta foydalanuvchini olish
```http
GET /api/users/:id
Authorization: Bearer YOUR_TOKEN
```

#### Foydalanuvchini yangilash
```http
PUT /api/users/:id
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "username": "new_username",
  "phone": "+998901234568",
  "role": "admin"
}
```

#### Foydalanuvchini o'chirish (Admin/Superadmin)
```http
DELETE /api/users/:id
Authorization: Bearer YOUR_TOKEN
```

### 📝 Murojaatlar

#### Barcha murojaatlarni olish
```http
GET /api/murojaatlar
Authorization: Bearer YOUR_TOKEN
```
*User o'zining murojaatlarini ko'radi, Admin/Superadmin barchasini ko'radi*

#### Bitta murojaatni olish
```http
GET /api/murojaatlar/:id
Authorization: Bearer YOUR_TOKEN
```

#### Yangi murojaat yaratish
```http
POST /api/murojaatlar
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "murojaat": "Men sizning xizmatingiz haqida savol bera olaman?"
}
```

#### Murojaatni yangilash
```http
PUT /api/murojaatlar/:id
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "murojaat": "Yangilangan murojaat matni",
  "status": "answered"
}
```
*User faqat murojaat matnini o'zgartirishi mumkin*
*Admin/Superadmin status ham o'zgartirishi mumkin*

#### Murojaatni o'chirish
```http
DELETE /api/murojaatlar/:id
Authorization: Bearer YOUR_TOKEN
```

### 🏢 Sohalar

#### Barcha sohalarni olish (Public)
```http
GET /api/sohalar
```

#### Bitta sohani olish (Public)
```http
GET /api/sohalar/:id
```

#### Yangi soha yaratish (Admin/Superadmin)
```http
POST /api/sohalar
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "soha_nomi": "IT soha",
  "soha_username": "it_soha"
}
```

#### Sohani yangilash (Admin/Superadmin)
```http
PUT /api/sohalar/:id
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "soha_nomi": "Yangi IT soha",
  "soha_username": "new_it_soha"
}
```

#### Sohani o'chirish (Admin/Superadmin)
```http
DELETE /api/sohalar/:id
Authorization: Bearer YOUR_TOKEN
```

## 🔑 Role va Ruxsatlar

### User (Oddiy foydalanuvchi)
- O'z profilini ko'rish va tahrirlash
- Murojaat yaratish, o'z murojaatlarini ko'rish, tahrirlash va o'chirish
- Sohalarni ko'rish

### Admin
- Userning barcha ruxsatlari
- Barcha foydalanuvchilarni ko'rish va o'chirish
- Barcha murojaatlarni ko'rish va tahrirlash (status o'zgartirish)
- Soha yaratish, tahrirlash va o'chirish

### Superadmin
- Admin bilan bir xil ruxsatlar (kelajakda qo'shimcha ruxsatlar qo'shish mumkin)

## 🔒 Xavfsizlik

- Parollar bcrypt bilan hashlanadi (10 rounds)
- JWT token 6 oy amal qiladi
- Role-based access control
- Protected routes middleware orqali himoyalangan

## 📊 Ma'lumotlar bazasi

### User Schema
```javascript
{
  username: String (unique, required),
  phone: String (unique, required),
  password: String (hashed, required),
  role: String (enum: ['user', 'admin', 'superadmin'], default: 'user'),
  createdAt: Date
}
```

### Murojaat Schema
```javascript
{
  murojaat: String (required),
  user_id: ObjectId (ref: 'User', required),
  status: String (enum: ['pending', 'rejected', 'accepted', 'answered'], default: 'pending'),
  createdAt: Date,
  updatedAt: Date
}
```

### Soha Schema
```javascript
{
  soha_nomi: String (unique, required),
  soha_username: String (unique, required),
  createdAt: Date
}
```

## 🧪 Testlash

Postman, Thunder Client yoki cURL bilan test qilishingiz mumkin.

### cURL misoli:
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test_user","phone":"+998901234567","password":"123456"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+998901234567","password":"123456"}'

# Get profile
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🐛 Xatoliklarni bartaraf etish

### MongoDB ulanmayapti?
- MongoDB servisi ishlab turganligini tekshiring
- `.env` faylida MONGODB_URI to'g'riligini tekshiring

### Token xatosi?
- Token to'g'ri yuborilganligini tekshiring: `Authorization: Bearer YOUR_TOKEN`
- Token muddati tugaganligini tekshiring

### Port band?
- `.env` faylida PORT o'zgartiring

## 📝 Muallif

Backend API - Node.js, Express, MongoDB, JWT

---

✅ Backend tayyor va ishlamoqda! Savol bo'lsa yozing.
