package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService products;
    public ProductController(ProductService products) { this.products = products; }
    @org.springframework.beans.factory.annotation.Autowired
    private com.fixkart.demo.Service.ImageStorage images;

    // Get a stored product image
    @GetMapping("/media/{name}")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.FileSystemResource> image(@PathVariable String name) {
        return images.read("products", name, false);
    }

    // Add a product with an optional image upload
    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    @org.springframework.transaction.annotation.Transactional
    public Product addWithImage(@Valid @RequestPart Product product,
            @RequestPart(required = false) org.springframework.web.multipart.MultipartFile image) {
        product.setImageUrl(image == null ? null : "/products/media/" + images.store("products", image));
        return products.addProduct(product);
    }

    // Update a product with an optional image replacement
    @PutMapping(path = "/{id}", consumes = "multipart/form-data")
    @org.springframework.transaction.annotation.Transactional
    public Product updateWithImage(@PathVariable Long id, @Valid @RequestPart Product product,
            @RequestParam(required = false) Integer expectedStock,
            @RequestPart(required = false) org.springframework.web.multipart.MultipartFile image) {
        String old = products.lockProduct(id).getImageUrl();
        product.setImageUrl(image == null ? old : "/products/media/" + images.store("products", image));
        Product saved = products.updateProduct(id, product, expectedStock);
        if (image != null) images.removeProductAfterCommit(old);
        return saved;
    }

    // List all products
    @GetMapping public List<Product> getAllProducts() { return products.getAllProducts(); }
    // Get a product by ID
    @GetMapping("/{id}") public Product getProduct(@PathVariable Long id) { return products.getProductById(id); }
    // Search products by name
    @GetMapping("/search") public List<Product> search(@RequestParam(defaultValue = "") String name) { return products.searchProducts(name); }
    // List products in a category
    @GetMapping("/category/{category}") public List<Product> byCategory(@PathVariable String category) { return products.getProductsByCategory(category); }
    // Add a product from JSON
    @PostMapping(consumes = "application/json") @ResponseStatus(HttpStatus.CREATED) public Product addProduct(@Valid @RequestBody Product product) { rejectManagedReference(product); return products.addProduct(product); }
    // Update a product from JSON
    @PutMapping(path = "/{id}", consumes = "application/json") public Product updateProduct(@PathVariable Long id, @Valid @RequestBody Product product, @RequestParam(required = false) Integer expectedStock) {
        rejectManagedReference(product);
        return products.updateProduct(id, product, expectedStock);
    }

    public record StockAdjustment(@jakarta.validation.constraints.NotNull Integer delta) {}

    // Adjust product stock
    @PatchMapping("/{id}/stock")
    public Product adjustStock(@PathVariable Long id, @Valid @RequestBody StockAdjustment adjustment) {
        return products.adjustStock(id, adjustment.delta());
    }

    private void rejectManagedReference(Product product) {
        if (product.getImageUrl() != null && product.getImageUrl().startsWith("/products/media/"))
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST, "Use multipart to manage uploaded images");
    }
    // Delete a product
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @org.springframework.transaction.annotation.Transactional
    public void deleteProduct(@PathVariable Long id) {
        String image = products.lockProduct(id).getImageUrl();
        products.deleteProduct(id);
        images.removeProductAfterCommit(image);
    }
}
