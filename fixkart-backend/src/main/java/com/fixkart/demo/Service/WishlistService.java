package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Entity.WishlistItem;
import com.fixkart.demo.Repository.CustomerRepository;
import com.fixkart.demo.Repository.WishlistRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WishlistService {
    private final WishlistRepository items;
    private final CustomerRepository customers;
    private final ProductService products;

    public WishlistService(WishlistRepository items, CustomerRepository customers, ProductService products) {
        this.items = items;
        this.customers = customers;
        this.products = products;
    }

    public List<Product> list(Long customerId) { return items.findProducts(customerId); }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Product add(Long customerId, Long productId) {
        var customer = customers.findByIdForCheckout(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Product product = products.lockProduct(productId);
        if (items.findByCustomerIdAndProductId(customerId, productId).isEmpty())
            items.save(new WishlistItem(customer, product));
        return product;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void remove(Long customerId, Long productId) {
        customers.findByIdForCheckout(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        items.findByCustomerIdAndProductId(customerId, productId).ifPresent(items::delete);
    }
}
