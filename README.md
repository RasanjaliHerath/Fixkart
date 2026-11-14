# FixKart

FixKart is a React and Spring Boot e-commerce project for TICT4233. The catalog and public repair form use the MySQL-backed API. The admin area uses the API to manage products, order status and repair bookings, and displays counts from the database.

## Run locally

1. Start MySQL in XAMPP and create the database once in phpMyAdmin.

   ```sql
   CREATE DATABASE IF NOT EXISTS fixkart_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. With a Java 21 JDK installed, run these commands from the project root in PowerShell. Set DB_USERNAME and DB_PASSWORD if your local database uses credentials other than root with an empty password.

   ```powershell
   Set-Location fixkart-backend
   $env:ADMIN_USERNAME = 'fixkart-admin'
   $env:ADMIN_PASSWORD = '<replace with a unique password of at least 12 characters>'
   .\mvnw.cmd spring-boot:run
   ```

3. Open a second PowerShell window at the project root. Use Node.js 20.19+ or 22.12+.

   ```powershell
   npm ci
   npm run dev -- --strictPort
   ```

4. Open http://localhost:5173. Sign in at /admin with the administrator credentials from step 2. The frontend defaults to http://localhost:8080/api. To override it, copy .env.example to .env.local and set VITE_API_BASE_URL to the backend origin, such as http://localhost:8080. Axios appends /api. If Vite runs at another origin, set FRONTEND_ORIGIN on the backend.

## Phase 09 scope

Customers can register, sign in, and place real orders with one product per order. The existing administrator API uses HTTP Basic. Offers, wishlist, compatibility data and advanced admin previews retain their existing demo behavior.

Run npm run lint and npm run build in the project root. Run .\mvnw.cmd package in fixkart-backend to execute backend tests and package the application. See the backend README for the endpoint table and CSRF flow.

See [customer checkout setup and testing](fixkart-backend/CHECKOUT.md) for session, CSRF, schema and API examples.
