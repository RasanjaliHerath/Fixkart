# Customer checkout

Start XAMPP MySQL, then run .\mvnw.cmd spring-boot:run in fixkart-backend and npm run dev -- --strictPort at the project root. Restart the backend so Hibernate applies the additive schema changes. Use localhost for both apps.

Hibernate adds demo_customers.password_hash and demo_customer_orders.delivery_address and request_key, plus a unique constraint on customer_id and request_key. Older rows retain null values. Existing customer rows with no password hash cannot sign in. For an HTTPS deployment set SESSION_COOKIE_SECURE=true and use a same-site frontend and API.

## Postman

Use the Desktop app and keep its cookie jar enabled. Before each POST, GET http://localhost:8080/api/csrf and copy token to the X-XSRF-TOKEN request header. Keep the XSRF-TOKEN cookie. Use No Auth for the customer endpoints and retain the JSESSIONID cookie from login. The admin endpoints still use Basic Auth.

1. POST /api/customer-auth/register with JSON containing name, email, phone, address, and password. Use a fresh test email and a password of at least 8 characters and at most 72 UTF-8 bytes. Expect 201. Reusing the email returns 409.
2. POST /api/customer-auth/login with email and password. Expect 200 and a session cookie. An incorrect password returns 401. GET /api/customer-auth/me checks the session.
3. POST /api/checkout with JSON like the example below. Replace the product ID with an in-stock test product. Expect 201. Reuse the exact payload to test idempotency. Changing quantity with the same key returns 409.
4. GET /api/checkout/{id} to reload the receipt as its owner. POST /api/customer-auth/logout to invalidate the session, then confirm GET /api/customer-auth/me returns 401.

Request

    {"productId":4,"quantity":2,"deliveryAddress":"123 Test Street, Colombo","requestKey":"checkout-example-0001"}

Example response

    {"id":2,"productId":4,"productName":"Test cable","quantity":2,"totalPrice":250.50,"status":"PLACED"}

## Browser

Open http://localhost:5173/register, create a test account and sign in. Use Buy Now on one test product, or leave one line in the cart, then complete the delivery and review steps. Confirm the saved order ID, quantity, total and status on the receipt. Refresh that page to confirm it loads from the API. Test a rejected order with a second tab reducing available stock after checkout opens. Confirm the cart still contains the item. Sign out and try opening the receipt URL again.

Checkout uses catalog prices and cash on delivery. Account demo history and tracking remain separate from real receipts. The React checkout retains the request key while the checkout page stays mounted, so retry an ambiguous network failure on that page before changing the order details.
