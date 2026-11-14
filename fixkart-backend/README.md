# FixKart Backend

A compact Spring Boot CRUD API for the FixKart university e-commerce project. The Maven project lives alongside the React frontend in `fixkart-backend` and can be imported into Spring Tool Suite as an Existing Maven Project.

## Stack and folders

- Java 21, Spring Boot 3.5.7, Maven Wrapper
- Spring Web, Spring Data JPA, Spring Security, Jakarta Validation, MySQL Connector/J
- Source base package: `com.fixkart.demo`
- Required layers: `Entity`, `Repository`, `Service`, `Controller`

The application has four entities: `Product`, `Customer`, `Order`, and `RepairBooking`. The order has `@ManyToOne` relationships to both Customer and Product. The React frontend runs separately from the backend.

## Database setup (XAMPP / MySQL)

Start MySQL in the XAMPP Control Panel. Create the database once in phpMyAdmin or the MySQL console:

```sql
CREATE DATABASE fixkart_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The default JDBC URL is `jdbc:mysql://localhost:3306/fixkart_db` with UTF-8 settings. This workspace's XAMPP-compatible server was queried read-only and reports MariaDB 10.4.32. Set `DB_URL` if the XAMPP service uses another port or JDBC URL, and set credentials in the environment rather than committing them:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/fixkart_db?useUnicode=true&characterEncoding=utf8&connectionCollation=utf8mb4_unicode_ci&serverTimezone=UTC'
$env:DB_USERNAME = 'root'
$env:DB_PASSWORD = ''
```

Hibernate uses the MariaDB dialect and `ddl-auto: update` to create/update the four new `demo_*` tables. The existing `products`, `users`, orders, and other legacy tables are separate and are not mapped by this application. Existing Flyway migration files are retained for reference but Flyway is not run by this simplified backend. No database is dropped or reset. The app started successfully against the local MariaDB server and Hibernate created/validated the separate CRUD tables.

## Security

Spring Security HTTP Basic protects every endpoint except product GET requests and `POST /api/repairs`. Configure the local administrator in the run environment:

```powershell
$env:ADMIN_USERNAME = 'fixkart-admin'
$env:ADMIN_PASSWORD = '<choose-a-unique-password-of-at-least-12-characters>'
```

The password is BCrypt encoded in memory; no administrator password is committed or saved to the database. Without both variables, protected requests remain inaccessible (401). Keep the credentials private and use HTTPS outside a local demo. Customer authentication and per-customer ownership are not implemented yet: customer CRUD and all order endpoints are admin-only. This is a development/academic foundation, not a production-ready customer account system. Repair submissions are public and only administrator users can read or edit bookings.

The API uses stateless HTTP Basic for administrators. CSRF protection is enabled. Call GET /api/csrf before a write and send the returned token header along with the XSRF-TOKEN cookie. CORS allows http://localhost:5173 by default. The React admin screen keeps Basic credentials in memory until sign-out or reload.

## Run in Spring Tool Suite

1. Install/select a Java 21 JDK and start the XAMPP MySQL service.
2. In STS choose **File → Import → Maven → Existing Maven Projects** and select this `fixkart-backend` folder.
3. Set the database and administrator environment variables in the run configuration.
4. Run `com.fixkart.demo.FixkartApplication` as a Spring Boot App.

Or run in PowerShell from this directory:

```powershell
.\mvnw.cmd clean test
.\mvnw.cmd spring-boot:run
```

## REST API

All requests and responses use JSON. Product, customer, and repair records include their database `id` in responses. Missing records return HTTP 404; validation errors return HTTP 400; duplicate customer email returns HTTP 409.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/products` | Public | List products |
| GET | `/api/products/{id}` | Public | Get product |
| GET | `/api/products/search?name=screen` | Public | Search product names |
| GET | `/api/products/category/{category}` | Public | Filter by category |
| POST | `/api/products` | Admin | Add product |
| PUT | `/api/products/{id}` | Admin | Update product |
| DELETE | `/api/products/{id}` | Admin | Delete product |
| GET | `/api/customers` | Admin | List customer records |
| GET | `/api/customers/{id}` | Admin | Get customer |
| POST | `/api/customers` | Admin | Add customer |
| PUT | `/api/customers/{id}` | Admin | Update customer |
| DELETE | `/api/customers/{id}` | Admin | Delete customer |
| GET | `/api/orders` | Admin | List orders |
| GET | `/api/orders/{id}` | Admin | Get order |
| GET | `/api/orders/customer/{customerId}` | Admin | List a customer's orders |
| POST | `/api/orders` | Admin | Place order; server calculates price and deducts stock |
| PATCH | `/api/orders/{id}/status` | Admin | Change order status, JSON body `{"status":"SHIPPED"}` |
| PATCH | `/api/orders/{id}/cancel` | Admin | Cancel a placed order and return stock |
| GET | `/api/repairs` | Admin | List repair bookings |
| GET | `/api/repairs/{id}` | Admin | Get repair booking |
| POST | `/api/repairs` | Public | Create a repair booking (initial status is `PENDING`) |
| PUT | `/api/repairs/{id}` | Admin | Update repair details/status |
| DELETE | `/api/repairs/{id}` | Admin | Delete repair booking |

Example order body (the submitted body has no total price; the API calculates it):

```json
{"customerId":1,"productId":1,"quantity":2,"type":"PURCHASE"}
```

Example repair body:

```json
{"customerName":"Demo Customer","email":"customer@example.com","phone":"0712345678","deviceModel":"Samsung Galaxy A54","fault":"Cracked screen"}
```

## Frontend connection notes

React uses the public catalog and repair-submission endpoints. Sign in at /admin using the configured administrator credentials to manage products, orders and repair bookings. Customer sign-in, ownership-scoped customer/order endpoints, and the previous Phase 08 DTO routes are not included in this simplified API.

## Verification limits

Build and unit checks should be run with `.\mvnw.cmd clean test`. A live database connection and REST smoke test require the local XAMPP server to be running.
