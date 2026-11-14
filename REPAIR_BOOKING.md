# Repair bookings

Start XAMPP MySQL and restart Spring Boot with .\mvnw.cmd spring-boot:run from fixkart-backend. Run npm run dev from the project root. Hibernate adds a nullable customer_id foreign key to demo_repair_bookings. Existing bookings remain visible to administrators. Legacy records without an owner are excluded from customer history.

## Customer requests

- POST /api/repair-bookings creates a booking with status PENDING. Send JSON with deviceModel, fault and phone. The server derives customer identity, name and email from the signed-in account.
- GET /api/repair-bookings/my lists bookings newest first.
- GET /api/repair-bookings/my/{id} returns the booking or 404 if it is missing or belongs to someone else.

## Administrator requests

Use HTTP Basic with the configured administrator account. GET /api/repairs lists all bookings and GET /api/repairs/{id} reads one. PATCH /api/repairs/{id}/status accepts {"status":"IN_PROGRESS"}. A pending or legacy under-review booking can move to in progress or cancelled. An in-progress booking can move to completed or cancelled. Completed and cancelled bookings are terminal. Existing PUT and DELETE routes require ADMIN, as does the legacy POST /api/repairs.

## Postman

Use the cookie jar and localhost consistently. Fetch GET /api/csrf before writes and copy the token into X-XSRF-TOKEN while keeping the XSRF-TOKEN cookie. Sign in through POST /api/customer-auth/login with a test customer's email and password and retain JSESSIONID. Submit {"deviceModel":"Test Phone A1","fault":"Test screen fault","phone":"0712345678"}. Expect 201 and save the returned ID. Verify the list and detail, then sign in as another customer and verify the detail returns 404. Use Basic Auth and a valid CSRF pair to update the booking as admin.

## Browser

Open /book-repair while signed out, enter a request and use Sign in to continue. After sign-in, check that the entered text and choices are restored. Photo previews are local to the form and must be selected again after navigation. Submit, confirm the booking ID and pending status, then open /profile/repairs and /profile to check the history, recent requests and count. Refresh after an admin status change. Preferred appointment information is saved in the request text and awaits confirmation from the service team.
