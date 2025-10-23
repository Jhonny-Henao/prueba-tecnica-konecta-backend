# Backend - Sistema de Ventas de Productos Financieros

Backend desarrollado con Node.js, Express y PostgreSQL para gestionar ventas de productos financieros con autenticación JWT y roles de usuario.

## 🛠️ Tecnologías

- **Node.js** v18+
- **Express** 4.x - Framework web
- **PostgreSQL** - Base de datos
- **Sequelize** - ORM
- **JWT** - Autenticación
- **bcryptjs** - Encriptación de contraseñas
- **express-validator** - Validaciones

## 📋 Requisitos Previos

- Node.js v18 o superior
- PostgreSQL instalado y corriendo
- npm o yarn

## 🚀 Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crear archivo `.env` en la raíz del proyecto:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=financial_sales_db
DB_USER=postgres
DB_PASSWORD=admin

JWT_SECRET=tu_clave_secreta_super_segura_2024
JWT_EXPIRES_IN=24h

PORT=5000
NODE_ENV=development

FRONTEND_URL=http://localhost:3000
```

### 3. Crear base de datos en PostgreSQL
```bash
# Conectarse a PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE financial_sales_db;

# Salir
\q
```

### 4. Inicializar base de datos con datos de prueba
```bash
npm run init-db
```

Este comando:
- Crea todas las tablas
- Inserta roles (Administrador, Asesor)
- Inserta productos (Crédito de Consumo, Libranza, Tarjeta de Crédito)
- Inserta franquicias (AMEX, VISA, MASTERCARD)
- Inserta estados de venta (Abierto, En Proceso, Finalizado)
- Crea usuarios de prueba
- Crea algunas ventas de ejemplo

### 5. Iniciar servidor en desarrollo
```bash
npm run dev
```

El servidor estará disponible en: `http://localhost:5000`

## 👥 Usuarios de Prueba

Después de ejecutar `npm run init-db`, tendrás estos usuarios:

| Email | Password | Rol |
|-------|----------|-----|
| admin@banco.com | Admin123 | Administrador |
| juan.perez@banco.com | Asesor123 | Asesor |
| maria.garcia@banco.com | Asesor123 | Asesor |

## 📡 Endpoints API

### Autenticación (`/api/auth`)

#### Generar Captcha
```http
GET /api/auth/captcha
```
Respuesta:
```json
{
  "success": true,
  "message": "Captcha generado exitosamente",
  "data": {
    "code": "A3K9P2",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresAt": 1234567890000
  }
}
```

#### Iniciar Sesión
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@banco.com",
  "password": "Admin123",
  "captcha": "A3K9P2",
  "captchaToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
Respuesta:
```json
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Admin Principal",
      "email": "admin@banco.com",
      "role": {
        "id": 1,
        "name": "Administrador"
      }
    }
  }
}
```

#### Verificar Token
```http
GET /api/auth/verify
Authorization: Bearer <token>
```

#### Cerrar Sesión
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

---

### Usuarios (`/api/users`) - Solo Administrador

#### Listar Usuarios
```http
GET /api/users
Authorization: Bearer <token>
```

#### Obtener Usuario por ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Crear Usuario
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nuevo Usuario",
  "email": "nuevo@banco.com",
  "password": "Password123",
  "role_id": 2
}
```

#### Actualizar Usuario
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nombre Actualizado",
  "email": "actualizado@banco.com"
}
```

#### Eliminar Usuario
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

---

### Ventas (`/api/sales`) - Administrador y Asesor

#### Obtener Catálogos
```http
GET /api/sales/catalogs
Authorization: Bearer <token>
```
Respuesta:
```json
{
  "success": true,
  "data": {
    "products": [...],
    "franchises": [...],
    "statuses": [...]
  }
}
```

#### Listar Ventas
```http
GET /api/sales
Authorization: Bearer <token>
```
- Admin: Ve todas las ventas
- Asesor: Solo ve sus ventas

#### Obtener Venta por ID
```http
GET /api/sales/:id
Authorization: Bearer <token>
```

#### Crear Venta
```http
POST /api/sales
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_id": 1,
  "requested_quota": 5000000,
  "rate": 12.50
}
```

Para Tarjeta de Crédito:
```json
{
  "product_id": 3,
  "requested_quota": 3000000,
  "franchise_id": 2
}
```

#### Actualizar Venta
```http
PUT /api/sales/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "requested_quota": 6000000,
  "status_id": 2
}
```

#### Eliminar Venta
```http
DELETE /api/sales/:id
Authorization: Bearer <token>
```

#### Obtener Total de Cupos
```http
GET /api/sales/summary/total
Authorization: Bearer <token>
```

---

### Estadísticas (`/api/stats`) - Solo Administrador (PLUS)

#### Dashboard General
```http
GET /api/stats/dashboard
Authorization: Bearer <token>
```

#### Ventas por Asesor
```http
GET /api/stats/sales-by-advisor
Authorization: Bearer <token>
```

#### Cupos por Producto
```http
GET /api/stats/quotas-by-product
Authorization: Bearer <token>
```

#### Ventas por Fecha
```http
GET /api/stats/sales-by-date?period=day
Authorization: Bearer <token>
```
Parámetros: `period=day|month|year`

#### Ventas por Estado
```http
GET /api/stats/sales-by-status
Authorization: Bearer <token>
```

---

## 🏗️ Estructura del Proyecto

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Configuración de Sequelize
│   ├── models/
│   │   ├── index.js             # Inicialización de modelos
│   │   ├── User.js              # Modelo de usuarios
│   │   ├── Role.js              # Modelo de roles
│   │   ├── Product.js           # Modelo de productos
│   │   ├── Franchise.js         # Modelo de franquicias
│   │   ├── Sale.js              # Modelo de ventas
│   │   └── SaleStatus.js        # Modelo de estados
│   ├── controllers/
│   │   ├── authController.js    # Login, captcha, JWT
│   │   ├── userController.js    # CRUD usuarios
│   │   ├── saleController.js    # CRUD ventas
│   │   └── statsController.js   # Estadísticas
│   ├── middlewares/
│   │   ├── auth.js              # Verificar JWT
│   │   ├── validateRole.js      # Validar roles
│   │   └── validators.js        # Validaciones
│   ├── routes/
│   │   ├── auth.routes.js       # Rutas de autenticación
│   │   ├── user.routes.js       # Rutas de usuarios
│   │   ├── sale.routes.js       # Rutas de ventas
│   │   └── stats.routes.js      # Rutas de estadísticas
│   ├── utils/
│   │   ├── captcha.js           # Generador de captcha
│   │   └── helpers.js           # Funciones auxiliares
│   ├── scripts/
│   │   └── initDatabase.js      # Script de inicialización
│   └── app.js                   # Aplicación principal
├── .env                         # Variables de entorno
├── .gitignore
├── package.json
└── README.md
```

## 🔒 Seguridad

- Contraseñas encriptadas con bcryptjs
- Autenticación con JWT
- Validación de roles (Administrador, Asesor)
- Validaciones en backend con express-validator
- Captcha para login
- CORS configurado

## 📝 Modelos de Base de Datos

### Roles
- id (PK)
- name
- created_at, updated_at

### Users
- id (PK)
- name
- email (unique)
- password (encriptada)
- role_id (FK → roles)
- created_at, updated_at

### Products
- id (PK)
- name
- code
- requires_rate (boolean)
- requires_franchise (boolean)
- created_at, updated_at

### Franchises
- id (PK)
- name
- code
- created_at, updated_at

### SaleStatuses
- id (PK)
- name
- code
- order
- created_at, updated_at

### Sales
- id (PK)
- product_id (FK → products)
- requested_quota (decimal)
- franchise_id (FK → franchises, nullable)
- rate (decimal, nullable)
- created_by_user_id (FK → users)
- updated_by_user_id (FK → users)
- status_id (FK → sale_statuses)
- status_changed_at
- status_changed_by_user_id (FK → users)
- created_at, updated_at

## 🧪 Probando con Postman

1. **Importar colección**: Puedes crear una colección en Postman con todos los endpoints
2. **Variables de entorno**:
   - `base_url`: `http://localhost:5000/api`
   - `token`: Se guarda automáticamente después del login

3. **Flujo de prueba**:
   ```
   1. GET {{base_url}}/auth/captcha
   2. POST {{base_url}}/auth/login (guardar token)
   3. GET {{base_url}}/sales (con token)
   4. POST {{base_url}}/sales (con token)
   5. GET {{base_url}}/stats/dashboard (con token)
   ```

## 🚀 Scripts Disponibles

- `npm start` - Inicia el servidor en producción
- `npm run dev` - Inicia el servidor en modo desarrollo (con nodemon)
- `npm run init-db` - Inicializa la base de datos con datos de prueba

## 📞 Soporte

Para problemas o preguntas sobre el backend, revisa:
1. Los logs de la consola
2. La respuesta de error del API
3. El estado de la base de datos