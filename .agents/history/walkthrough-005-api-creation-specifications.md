# Walkthrough - REST API Specification & Task List

Defined task list and REST API signatures for all core use-cases (Dashboard listing, Pagination, UPC Barcode/Title Search, Expiry Date Filtering, Product CRUD, and Authentication).

## Changes Made

### API Documentation & Signatures
- **Auth APIs**:
  - `POST /auth/register`: User registration with HTTP-only cookie.
  - `POST /auth/login`: User authentication with HTTP-only cookie.
  - `POST /auth/logout`: Clears authentication cookie.
- **Product APIs**:
  - `GET /products`: Paginated product listing (max 20 per page default, sorted by soonest expiry date), with search (`search=...`) and expiry filtering (`expiringInMonths=...`).
  - `POST /products`: Add new product (manual entry or UPC barcode scanning).
  - `GET /products/:id`: Retrieve single product details.
  - `PUT /products/:id`: Edit product title, UPC code, quantity amount, and expiry date.
  - `DELETE /products/:id`: Delete product record.

---

## Verification & Interactive Swagger
- All API signatures are implemented in [productRoutes.js](file:///d:/Expire_date_manager/expiry-date-express-server/src/routes/productRoutes.js) and [authRoutes.js](file:///d:/Expire_date_manager/expiry-date-express-server/src/routes/authRoutes.js).
- Interactive OpenAPI documentation available at `http://localhost:5001/api-docs`.
