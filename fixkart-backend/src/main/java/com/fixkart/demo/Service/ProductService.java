package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository products;
    public ProductService(ProductRepository products) { this.products = products; }
    public Product addProduct(Product product) { product.setId(null); return products.save(product); }
    public List<Product> getAllProducts() { return products.findAll(); }
    public Product getProductById(Long id) { return products.findById(id).orElseThrow(() -> missing("Product", id)); }
    public Product lockProduct(Long id) {
        return products.findByIdForUpdate(id).orElseThrow(() -> missing("Product", id));
    }
    @org.springframework.transaction.annotation.Transactional
    public Product updateProduct(Long id, Product details) {
        return updateProduct(id, details, null);
    }
    @org.springframework.transaction.annotation.Transactional
    public Product updateProduct(Long id, Product details, Integer expectedStock) {
        Product product = lockProduct(id);
        product.setName(details.getName()); product.setDescription(details.getDescription());
        product.setPrice(details.getPrice());
        if (expectedStock != null && !expectedStock.equals(details.getStock())) {
            if (!expectedStock.equals(product.getStock())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock changed. Refresh the product and try again.");
            product.setStock(details.getStock());
        } else if (expectedStock == null && !details.getStock().equals(product.getStock())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Use a stock adjustment or supply expectedStock when changing stock.");
        } product.setCategory(details.getCategory());
        product.setBrand(details.getBrand()); product.setImageUrl(details.getImageUrl());
        return products.save(product);
    }
    @org.springframework.transaction.annotation.Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        try {
            products.delete(product);
            products.flush();
        } catch (org.springframework.dao.DataIntegrityViolationException error) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This product is referenced by an order and cannot be deleted", error);
        }
    }
    @org.springframework.transaction.annotation.Transactional
    public Product adjustStock(Long id, int delta) {
        Product product = lockProduct(id);
        long updated = (long) product.getStock() + delta;
        if (delta == 0 || updated < 0 || updated > Integer.MAX_VALUE)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adjustment would result in invalid stock");
        product.setStock((int) updated);
        return product;
    }

    public List<Product> searchProducts(String name) { return products.findByNameContainingIgnoreCase(name); }
    public List<Product> getProductsByCategory(String category) { return products.findByCategoryIgnoreCase(category); }
    static ResponseStatusException missing(String type, Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, type + " " + id + " was not found");
    }
}
