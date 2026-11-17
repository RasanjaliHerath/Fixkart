<h1 align="center">FixKart</h1>

<p align="center"><strong>Best Parts. Best Repairs.</strong></p>

<p align="center">
  A full-stack storefront for mobile accessories and replacement parts, with online repair booking and a dedicated admin workspace.
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&amp;logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES%20modules-F7DF1E?logo=javascript&amp;logoColor=black">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&amp;logoColor=white">
  <img alt="Java 21" src="https://img.shields.io/badge/Java-21-E76F00">
  <img alt="Spring Boot 3.5.7" src="https://img.shields.io/badge/Spring%20Boot-3.5.7-6DB33F?logo=springboot&amp;logoColor=white">
  <img alt="MySQL and MariaDB" src="https://img.shields.io/badge/Database-MySQL%20%2F%20MariaDB-4479A1?logo=mysql&amp;logoColor=white">
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#api-overview">API</a>
</p>

## Features

### Storefront and customer account

- Browse the live catalog, search products, filter by category, brand, price, or availability, and view product photos and current stock.
- Save products to a customer wishlist and manage a saved address book with a default address.
- Review server-calculated prices and eligible promotions before placing a cash-on-delivery order. Checkout supports one product line per order and saves the delivery details as an order snapshot.
- Recover an order after an interrupted checkout using its request key. The backend validates stock and deducts it in the order transaction.
- View receipts, order history, and tracking for orders owned by the signed-in customer.
- Submit inquiries through the public contact form. The storefront provides a responsive layout, Light and Dark modes, and five accent themes.

### Repair booking

- Signed-in customers can submit a repair request with device and fault details and optional photos.
- Customers can view their own bookings, photos, and current repair status. Administrators can review incoming requests and manage their status.

### Admin workspace

| Area | Available actions |
| --- | --- |
| Overview | View database-backed product, customer, order, and repair metrics and recent activity |
| Catalog and inventory | Manage products and photos, adjust stock, and identify low or out-of-stock products |
| Promotions | Create and schedule offers, select eligible products or a category, and manage optional offer images |
| Orders | Review orders, confirm status changes, correct a status with a recorded reason, and archive or restore delivered orders |
| Customers | Find accounts, deactivate them to block access, and restore them while retaining linked records |
| Contact inbox | Review inquiries, update message status, and delete messages individually or in batches |

### Order tracking and corrections

Customer tracking reads the latest saved status. Administrators can advance an order through its fulfillment stages or correct it back one stage through a separate, reason-required action. Reversing a delivered status requires a second confirmation. Status history records the previous status, new status, time, reason, and administrator. Corrections preserve the order’s archive state and stock. Reopening a cancelled order is unavailable because cancellation can restore stock.

### Current limits

- Checkout supports cash on delivery and a single product line. Online payments and multi-product orders are planned.
- Device compatibility, standalone admin category management, advanced analytics, and store settings contain demo or browser-local functionality. The storefront catalog and admin overview use backend data.
- The password reset screen and AI Assistant route are placeholders. Password changes from a signed-in account are implemented.
- Contact messages are saved in the inbox. In-app replies and automated email delivery are planned.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, JavaScript, Vite 8, React Router |
| Styling and interaction | Tailwind CSS, CSS, Lucide icons, Motion |
| HTTP client | Axios with session cookies and CSRF headers |
| Backend | Java 21, Spring Boot 3.5.7, Spring Web, Jakarta Validation |
| Security | Spring Security, BCrypt, session-based browser authentication |
| Persistence | Spring Data JPA, Hibernate, MySQL Connector/J, MySQL or MariaDB |
| Verification | ESLint, Vite production build, Maven Wrapper, JUnit, Mockito, MockMvc |

## Architecture

```mermaid
flowchart LR
    Customer["Customer storefront"] --> React["React and Vite"]
    Admin["Admin workspace"] --> React
    React -->|"REST requests, session cookies and CSRF header"| Security["Spring Security"]
    Security --> API["Spring Boot REST controllers and validation"]
    API --> Services["Application services"]
    Services --> JPA["Spring Data JPA"]
    JPA --> Database[("MySQL or MariaDB")]
    Services --> Uploads[("Local media storage")]
```

The frontend and API run separately during development. Spring Boot owns pricing, checkout, authorization, and database writes. The database stores image references, while uploaded files live in the configured filesystem directory.

## Repository structure

```text
FixKart/
├── src/
│   ├── assets/           Images and other bundled media
│   ├── components/       Shared storefront and admin components
│   ├── context/          Session, cart, wishlist, and theme state
│   ├── hooks/            Shared React hooks
│   ├── pages/            Storefront, account, and admin routes
│   ├── services/         Axios client and API integrations
│   └── styles/           Shared styles and motion utilities
├── public/               Static files served by Vite
├── fixkart-backend/
│   ├── src/main/java/com/fixkart/demo/
│   │   ├── Controller/   REST endpoints
│   │   ├── Entity/       JPA models
│   │   ├── Repository/   Database access and queries
│   │   ├── Service/      Business logic and transactions
│   │   └── config/       Security and CORS configuration
│   ├── src/main/resources/
│   ├── src/test/
│   └── pom.xml
├── .env.example
├── package.json
└── README.md
```

## Screenshots

Screenshot placeholders. Capture the running app with sample data and place the files at these repository-relative paths before adding image embeds.

| Screen | Suggested file |
| --- | --- |
| Storefront home | `docs/screenshots/storefront-home.png` |
| Shop and filters | `docs/screenshots/shop-catalog.png` |
| Checkout | `docs/screenshots/checkout.png` |
| Repair booking | `docs/screenshots/repair-booking.png` |
| Customer order tracking | `docs/screenshots/order-tracking.png` |
| Admin overview | `docs/screenshots/admin-overview.png` |
| Admin orders and status history | `docs/screenshots/admin-orders.png` |

## Run locally

### Prerequisites

- Git
- Node.js **22.13 or newer in the 22.x line**, or Node.js **24+**, with npm
- Java **21 JDK** and a matching `JAVA_HOME`
- MySQL or MariaDB. The MySQL service bundled with XAMPP can be used.
- The Maven Wrapper is included. Its first run may need internet access to download Maven and dependencies.

```shell
git clone https://github.com/rasanjaliherath/FixKart.git
cd FixKart
```

### 1. Create the database

Start the database server, then run this in the MySQL client or phpMyAdmin.

```sql
CREATE DATABASE IF NOT EXISTS fixkart_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Use a local database account with permission to read and write `fixkart_db` and create or alter its tables. Hibernate uses `ddl-auto=update` to initialize the mapped schema on startup. Existing migration files are retained in the repository. The current Maven setup does not run Flyway.

### 2. Start Spring Boot

From the project root in PowerShell, set the values for your machine and start the backend. The quoted values below are placeholders.

```powershell
Set-Location fixkart-backend
$env:DB_USERNAME = '<local-database-user>'
$env:DB_PASSWORD = '<local-database-password>'
$env:ADMIN_USERNAME = '<local-admin-username>'
$env:ADMIN_PASSWORD = '<unique-password-of-at-least-12-characters>'
$env:FRONTEND_ORIGIN = 'http://localhost:5173'
.\mvnw.cmd spring-boot:run
```

On macOS or Linux, set the same variables with `export` and run `./mvnw spring-boot:run` from `fixkart-backend`. In an IDE, set them in the run configuration for `com.fixkart.demo.FixkartApplication`. The backend example file lists settings for reference. Spring Boot does not automatically import that dotenv file.

The API defaults to `http://localhost:8080/api`. A read-only connection check is `GET http://localhost:8080/api/products`. For a fresh database, sign in to the admin workspace and add a product with a price and stock quantity before trying checkout.

### 3. Start React

Open a second terminal at the project root.

```shell
npm ci
npm run dev -- --strictPort
```

Open [the local storefront](http://localhost:5173) or [the local admin workspace](http://localhost:5173/admin). Use the credentials you configured for the admin workspace. Create a separate storefront account to try customer checkout and repair booking.

The default API origin works with the default backend port. If the backend origin changes, copy the root `.env.example` to `.env.local`, edit `VITE_API_BASE_URL`, and restart Vite. If Vite uses a different host or port, set `FRONTEND_ORIGIN` to that exact origin and restart Spring Boot. Use `localhost` consistently for local cookie-based requests.

### Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DB_URL` | Spring Boot | JDBC URL. Defaults to the local `fixkart_db` database on port 3306 with Unicode and UTC settings |
| `DB_USERNAME`, `DB_PASSWORD` | Spring Boot | Local database credentials |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Spring Boot | Configure the local admin account. Set both and use a password of at least 12 characters |
| `FRONTEND_ORIGIN` | Spring Boot | One exact browser origin, such as `http://localhost:5173` |
| `SERVER_PORT` | Spring Boot | HTTP port, default `8080` |
| `SESSION_COOKIE_SECURE` | Spring Boot | Defaults to `false` for local HTTP. Use `true` for HTTPS |
| `FIXKART_UPLOAD_DIR` | Spring Boot | Writable media directory. Defaults to `uploads` relative to the backend process |
| `VITE_API_BASE_URL` | React | Backend origin or API base URL. Defaults to `http://localhost:8080`. The client adds `/api` when needed |

Keep database and administrator credentials in the backend run environment. Vite exposes its variables to the browser.

## API overview

| Access | Method and path | Purpose |
| --- | --- | --- |
| Public | `GET /api/products`, `/api/products/{id}`, `/api/products/search`, `/api/products/category/{category}` | Browse, search, and filter the catalog |
| Public | `GET /api/promotions`, `/api/promotions/quote` | Browse eligible offers and quote a product discount |
| Public | `POST /api/contact` | Submit an inquiry |
| Public | `GET /api/csrf` | Obtain the CSRF token and header name |
| Public with CSRF | `POST /api/customer-auth/register`, `/api/customer-auth/login`, `/api/admin-auth/login` | Register or start a browser session |
| Customer | `GET /api/customer-auth/me`, `/api/orders/my` | Check the session and read the customer’s orders |
| Customer | `POST /api/checkout`, `GET /api/checkout/{id}`, `/api/checkout/attempts/{key}` | Place an order, read its receipt, or recover a prior attempt |
| Customer | `POST /api/repair-bookings`, `GET /api/repair-bookings/my`, `/api/repair-bookings/my/{id}` | Submit and track repair bookings |
| Customer | `/api/customer-addresses`, `/api/wishlist`, `/api/customer-auth/settings` | Manage saved addresses, wishlist, and profile settings |
| Admin | `GET /api/admin/overview`, `/api/admin/customers` | Read dashboard metrics and customer accounts |
| Admin | `PATCH /api/customers/{id}/account-status` | Deactivate or restore a customer account |
| Admin | `POST /api/products`, `PUT /api/products/{id}`, `DELETE /api/products/{id}`, `PATCH /api/products/{id}/stock` | Manage catalog products and inventory |
| Admin | `GET /api/orders`, `PATCH /api/orders/{id}/status`, `/api/orders/{id}/status-correction`, `/api/orders/{id}/archive` | Review orders and manage their status and archive state |
| Admin | `GET /api/orders/{id}/status-history` | Read the order audit trail |
| Admin | `/api/repairs`, `/api/admin/promotions`, `/api/admin/contact-messages` | Manage repairs, promotions, and the support inbox |

The [controller source](fixkart-backend/src/main/java/com/fixkart/demo/Controller) documents the available routes and request shapes. Order status updates and cancellations require the order’s current `expectedRevision` in the request body.

### Authentication and security

- React signs customers and administrators in through separate login endpoints and keeps their server-side security contexts separate. Administrators can also use HTTP Basic for the admin API.
- Customer passwords use BCrypt. Protected customer endpoints resolve ownership from the authenticated session. Admin mutations require the ADMIN role.
- For a manual API session, enable the cookie jar. Request `/api/csrf`, retain the `XSRF-TOKEN` cookie, and send the returned token in the returned header name on mutations. Fetch a fresh token after login and keep the returned session cookie.
- Uploaded product and offer media are publicly readable. Repair photos are restricted to the booking owner or administrator.

## Tests and build

| Command | Directory | Purpose |
| --- | --- | --- |
| `npm run lint` | Repository root | Lint React and JavaScript source |
| `npm run build` | Repository root | Generate the production frontend in `dist/` |
| `npm run preview` | Repository root | Preview the production frontend locally |
| `.\mvnw.cmd test` | `fixkart-backend` | Run the backend test suite on Windows |
| `.\mvnw.cmd package` | `fixkart-backend` | Run tests and package the Spring Boot application on Windows |
| `./mvnw test` or `./mvnw package` | `fixkart-backend` | Run the equivalent Maven commands on macOS or Linux |

Backend tests cover service and controller behavior such as stock handling, authorization, CSRF, promotion media, and order status corrections. A browser smoke test with a live database is a separate verification step.

## Future enhancements

- Support multi-product orders and integrate an online payment provider.
- Add email-based password recovery and order or repair notifications.
- Replace demo category management, compatibility metadata, settings, and analytics with backend-backed workflows.
- Add API contract documentation and automated browser tests.
- Build the AI shopping assistant around real catalog and repair information.

## Developer

**Rasanjali Herath** · Full-Stack Developer

[GitHub](https://github.com/rasanjaliherath) · [Portfolio](https://rasanjaliherath.github.io/) · [Email](mailto:krherath.dev@gmail.com)
