# FixKart admin dashboard

Start MySQL in XAMPP. In fixkart-backend set ADMIN_USERNAME and ADMIN_PASSWORD (12 to 72 UTF-8 bytes for browser login) in PowerShell, then run .\mvnw.cmd spring-boot:run. In the project root run npm run dev -- --strictPort. Open http://localhost:5173/admin. For HTTPS set SESSION_COOKIE_SECURE=true.

The browser sends credentials once to POST /api/admin-auth/login. The server rotates the session ID and stores the admin context separately from the customer context. GET /api/admin-auth/me checks the session. POST /api/admin-auth/logout revokes administrator access. Existing HTTP Basic clients can continue using the configured credentials.

GET /api/admin/overview returns counts and the five latest orders and repairs. Pending orders are PLACED, pending repairs are PENDING, and low stock means five units or fewer. Registered customers have a password hash. GET /api/admin/customers returns contact details and order and repair counts without credentials.

Use Products to search, create, edit price or stock, and confirm deletions. Products referenced by orders return 409 on deletion. Use Orders to view the delivery address and advance fulfillment one status at a time. Use Repairs to update status through PATCH /api/repairs/{id}/status. Customers see the update after reloading My Repairs.

In Postman Desktop retain the cookie jar. Before each write, GET /api/csrf and send its token as X-XSRF-TOKEN with the matching cookie. POST /api/admin-auth/login with username and password as JSON. Verify /api/admin-auth/me, then exercise /api/admin/overview, /api/admin/customers, /api/products, /api/orders and /api/repairs. After logout, request the overview again and expect 401. Use test products and bookings.

In the browser, refresh the dashboard after signing in, compare its counts with the management pages, exercise a test product, update a test repair, and confirm the new status from the owner's account. Sign out and reopen /admin to check the sign-in gate.
