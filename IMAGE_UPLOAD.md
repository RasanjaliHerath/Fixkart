# Image uploads

Set FIXKART_UPLOAD_DIR to an absolute directory such as F:/INTERN-SE/FixKart/fixkart/uploads before starting Spring Boot. The default is uploads relative to the backend process working directory. Keep the directory outside source and public static folders. Back up this directory and MySQL together. Restart with the same directory to retain access.

JPG, PNG and WebP are decoded server-side. Each file is limited to 5 MB and 20 megapixels. Repairs accept up to three photos. Multipart requests are limited to 17 MB. Original filenames are discarded.

Admin Products uses a file picker and preview. POST /api/products and PUT /api/products/{id} accept a multipart JSON part named product and an optional file part named image. Omitting the file on multipart edit preserves the previous image. GET /api/products/media/{filename} serves public catalog images. Existing image URLs continue to display. Product.imageUrl stores the managed reference.

Customers submit POST /api/repair-bookings with a JSON part named booking and up to three repeated photos file parts. The JSON contains deviceModel, fault and phone. demo_repair_photos stores booking_id and stored_name. Customer photo URLs use GET /api/repair-bookings/my/{id}/photos/{filename}. Admin photo URLs use GET /api/repairs/{id}/photos/{filename}. Both check the booking and its photo references before reading from disk. Customers must reselect photos after a sign-in redirect.

Postman Desktop: retain the session cookie from customer or admin login. Fetch GET /api/csrf before a write and send the token in X-XSRF-TOKEN with its cookie. Use multipart form-data. Give the JSON part application/json content type. Test with disposable records. Compare the returned references with the configured folder, then retrieve each image using the correct role. Use another customer and a signed-out session to check that private photos cannot be retrieved.

Browser: add or edit a product in Admin Products, then verify the image in Shop and Product Details. Submit a repair with photos and check My Repairs and Admin Repair Details. Refresh the pages and restart the backend using the same upload directory.

Files created during a rolled-back save are removed. Superseded multipart product images and images attached to deleted records are cleaned up after commit. A process crash or filesystem cleanup error can leave an unreferenced file. A successful repair whose response is lost can be resubmitted as a second booking. Keep private files protected at the filesystem level.
