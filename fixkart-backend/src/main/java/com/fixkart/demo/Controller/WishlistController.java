package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Service.WishlistService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistService wishlist;

    public WishlistController(WishlistService wishlist) { this.wishlist = wishlist; }

    public record AddItem(@NotNull @Positive Long productId) {}

    // List wishlist items
    @GetMapping
    public List<Product> list(Authentication user) { return wishlist.list(customerId(user)); }

    // Add a product to the wishlist
    @PostMapping
    public Product add(Authentication user, @Valid @RequestBody AddItem input) {
        return wishlist.add(customerId(user), input.productId());
    }

    // Remove a product from the wishlist
    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(Authentication user, @PathVariable @Positive Long productId) {
        wishlist.remove(customerId(user), productId);
    }

    private Long customerId(Authentication user) { return Long.valueOf(user.getName()); }
}
