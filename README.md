# Bechedaw Server

## 1. Project Name

**Bechedaw** - a classified marketplace REST API server.

## 2. Project Description

Bechedaw is a backend application that helps buyers and sellers trade products through an organized marketplace. It solves common marketplace problems such as finding products, managing seller listings, placing orders, processing payments, and communicating with an AI shopping assistant.

Main capabilities include:

- Managing users and sellers
- Creating, updating, searching, and filtering product listings
- Organizing listings by category
- Creating and tracking customer orders
- Initiating and tracking payments
- SSLCommerz payment success, failure, cancellation, and IPN callbacks
- AI-based chat and product recommendations
- JWT authentication using JWKS from the frontend authentication service

## 3. Technology, Packages, and Libraries

- **Runtime:** Node.js
- **Language:** TypeScript
- **Web framework:** Express.js 5
- **Database:** MongoDB using the official MongoDB Node.js driver
- **Authentication:** JOSE/JWKS with bearer JWT tokens
- **AI:** Google Gemini through `@google/genai`
- **Payment gateway:** SSLCommerz through `sslcommerz-lts`
- **Environment variables:** `dotenv`
- **Cross-origin requests:** `cors`
- **Development and build tools:** `tsx`, TypeScript, and `tsc`

## 4. Where We Get the API

### Local server API

The server runs on port `5000` by default. The base API URL is:

```text
http://localhost:5000/api/v1
```

Available route groups:

| Route | Purpose |
| --- | --- |
| `/listing` | Public listing information and active listings |
| `/listing` (protected routes) | Listing management |
| `/category` | Category management |
| `/user` | User information |
| `/seller` | Seller information |
| `/order` | Order management |
| `/payment` | Payments and SSLCommerz callbacks |
| `/chat` | AI conversations and streaming chat |

The root health or test route is:

```text
http://localhost:5000/
```

### External API and service sources

- **MongoDB:** Create a MongoDB Atlas cluster or use a local MongoDB database. The connection string is stored in `DB_URI`.
- **JWT/JWKS authentication:** The server verifies bearer tokens using the Next.js authentication endpoint configured by `CLIENT_URI`, specifically `${CLIENT_URI}/api/auth/jwks`.
- **Google Gemini:** Create an API key from Google AI Studio and set `GEMINI_API_KEY`. Choose a supported model and set `GEMINI_MODEL`.
- **SSLCommerz:** Register a sandbox or live merchant account and use the sandbox/live store ID and password for `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASS`.

Protected API routes require:

```http
Authorization: Bearer <JWT_TOKEN>
```

## 5. File Structure

```text
bechedaw_server/
|-- README.md
|-- package.json
|-- package-lock.json
|-- tsconfig.json
|-- tsconfig.build.json
|-- src/
|   |-- app.ts                 # Express application and middleware
|   |-- server.ts              # Database connection and server startup
|   |-- config/
|   |   `-- db.ts              # MongoDB connection and database instance
|   |-- jwt/
|   |   `-- jwt.ts             # JWKS token verification middleware
|   |-- routes/
|   |   `-- index.ts           # Main API route registration
|   |-- modules/
|   |   |-- user/              # User routes, controller, and model
|   |   |-- seller/            # Seller routes, controller, and service
|   |   |-- listing-cat/       # Category routes and CRUD logic
|   |   |-- listing/           # Listing routes, model, and CRUD/search logic
|   |   |-- order/             # Order routes, model, and CRUD logic
|   |   |-- payment/           # SSLCommerz and payment logic
|   |   `-- chat/              # Gemini chat and conversation logic
|   `-- types/
|       `-- sslcommerz-lts.d.ts
`-- .env                      # Local environment variables (not committed)
```

## 6. How to Set Up the Project Locally

### 1. Prerequisites

Install:

- Node.js 20 or a newer supported version
- npm
- MongoDB Atlas or MongoDB Community Server

### 2. Clone and install

```bash
git clone <your-repository-url>
cd bechedaw_server
npm install
```

### 3. Create the environment file

Create a `.env` file in the project root:

```env
DB_URI=mongodb://127.0.0.1:27017/bechedaw
CLIENT_URI=http://localhost:3000
SERVER_URL=http://localhost:5000

GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model

SSLCOMMERZ_STORE_ID=your_sslcommerz_store_id
SSLCOMMERZ_STORE_PASS=your_sslcommerz_store_password
SSLCOMMERZ_STORE_IS_LIVE=false
```

For MongoDB Atlas, replace `DB_URI` with the connection string for your cluster.

### 4. Start the server

Development mode with automatic restart:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000/api/v1
```

### 5. Build and run in production

```bash
npm run build
npm start
```

The production build is generated in the `dist/` directory.

### 6. Useful validation commands

```bash
npm run typecheck
npm run build
```