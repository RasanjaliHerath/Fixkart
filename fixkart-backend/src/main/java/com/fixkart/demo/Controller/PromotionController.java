package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Promotion;
import com.fixkart.demo.Repository.PromotionRepository;
import com.fixkart.demo.Service.PromotionPricing;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class PromotionController {
    private final PromotionRepository promotions;
    private final PromotionPricing pricing;
    private final com.fixkart.demo.Service.ProductService products;

    public PromotionController(PromotionRepository promotions, PromotionPricing pricing, com.fixkart.demo.Service.ProductService products) {
        this.products = products;
        this.promotions = promotions;
        this.pricing = pricing;
    }

    @GetMapping("/api/promotions")
    public List<Promotion> active() { return pricing.activeOffers(); }

    @GetMapping("/api/promotions/quote")
    public PromotionPricing.Quote quote(@RequestParam @Positive Long productId, @RequestParam @Positive Integer quantity,
            jakarta.servlet.http.HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-store");
        return pricing.quote(products.getProductById(productId), quantity);
    }

    @GetMapping("/api/admin/promotions")
    public List<Promotion> list() { return promotions.findAll(); }

    @PostMapping("/api/admin/promotions")
    @ResponseStatus(HttpStatus.CREATED)
    public Promotion create(@Valid @RequestBody Promotion form) {
        form.id = null;
        form.createdAt = Instant.now();
        return save(form);
    }

    @PutMapping("/api/admin/promotions/{id}")
    public Promotion update(@PathVariable Long id, @Valid @RequestBody Promotion form) {
        form.id = id;
        form.createdAt = find(id).createdAt;
        return save(form);
    }

    @DeleteMapping("/api/admin/promotions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { promotions.delete(find(id)); }

    private Promotion find(Long id) {
        return promotions.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private Promotion save(Promotion form) {
        if (!form.startsAt.isBefore(form.endsAt) ||
                (form.active && !Instant.now().isBefore(form.endsAt)) ||
                (form.productIds.isEmpty() && (form.category == null || form.category.isBlank())) ||
                (form.discountType == Promotion.DiscountType.PERCENTAGE && form.discountValue.compareTo(BigDecimal.valueOf(100)) > 0))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Check discount, dates and eligible products or category");
        form.updatedAt = Instant.now();
        return promotions.save(form);
    }
}

