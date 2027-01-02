# FixKart
<img width="50%"  alt="fixkart1" src="https://github.com/user-attachments/assets/ba64576f-ecf3-4ace-bb1d-dc32ae499525" />
<img width="50%" alt="fixkart2" src="https://github.com/user-attachments/assets/22838ccd-3f05-4c34-9da7-fca207b344b1" />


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
   npm run dev -- --strictPortAttach files by dragging & dropping, selecting or pasting them.

   ```

4. Open http://localhost:5173. Sign in at /admin with the administrator credentials from step 2. The frontend defaults to http://localhost:8080/api. To override it, copy .env.example to .env.local and set VITE_API_BASE_URL to the backend origin, such as http://localhost:8080. Axios appends /api. If Vite runs at another origin, set FRONTEND_ORIGIN on the backend.



See [customer checkout setup and testing](fixkart-backend/CHECKOUT.md) for session, CSRF, schema and API examples.
<img width="1899" height="913" alt="fixkart4" src="https://github.com/user-attachments/assets/5d112e95-9314-4e6a-af9c-9986bc04ddfb" />
<img width="1894" height="910" alt="fixkart3" src="https://github.com/user-attachments/assets/125bd9a4-8cab-4622-8383-66b911efe842" />
![Uploading fixkart9.png…]()
<img width="1897" height="900" alt="fixkart10" src="https://github.com/user-attachments/assets/6ab138e0-3dc9-4da0-93e0-8f3ae4adf0f2" />
<img width="1906" height="898" alt="fixkart11" src="https://github.com/user-attachments/assets/7ec8a59e-36f8-4b67-80e2-049420641f3a" />






