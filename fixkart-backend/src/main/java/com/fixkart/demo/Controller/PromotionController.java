package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Promotion;
import com.fixkart.demo.Repository.PromotionRepository;
import com.fixkart.demo.Service.PromotionPricing;
import com.fixkart.demo.Service.ImageStorage;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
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
    private static final String MEDIA_PREFIX = "/promotions/media/";
    private final ImageStorage images;
    private final PromotionRepository promotions;
    private final PromotionPricing pricing;
    private final com.fixkart.demo.Service.ProductService products;

    public PromotionController(PromotionRepository promotions, PromotionPricing pricing, com.fixkart.demo.Service.ProductService products, ImageStorage images) {
        this.products = products;
        this.images = images;
        this.promotions = promotions;
        this.pricing = pricing;
    }

    // List currently available promotions
    @GetMapping("/api/promotions")
    public List<Promotion> active() { return pricing.activeOffers(); }

    // Calculate the promotion discount for a product and quantity
    @GetMapping("/api/promotions/quote")
    public PromotionPricing.Quote quote(@RequestParam @Positive Long productId, @RequestParam @Positive Integer quantity,
            jakarta.servlet.http.HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-store");
        return pricing.quote(products.getProductById(productId), quantity);
    }

    // List all promotions for admins
    @GetMapping("/api/admin/promotions")
    public List<Promotion> list() { return promotions.findAll(); }

    // Get a stored promotion image
    @GetMapping("/api/promotions/media/{name}")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.FileSystemResource> image(@PathVariable String name) {
        return images.read("promotions", name, false);
    }

    // Create a promotion from JSON
    @PostMapping(path = "/api/admin/promotions", consumes = "application/json")
    @ResponseStatus(HttpStatus.CREATED)
    public Promotion create(@Valid @RequestBody Promotion form) {
        return createWithImage(form, null);
    }

    // Create a promotion with an optional image
    @PostMapping(path = "/api/admin/promotions", consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Promotion createWithImage(@Valid @RequestPart("offer") Promotion form,
            @RequestPart(required = false) MultipartFile image) {
        form.id = null;
        form.createdAt = Instant.now();
        form.imageUrl = image == null ? null : MEDIA_PREFIX + images.store("promotions", image);
        return save(form);
    }

    // Update promotion details and keep its image
    @PutMapping(path = "/api/admin/promotions/{id}", consumes = "application/json")
    @Transactional
    public Promotion update(@PathVariable Long id, @Valid @RequestBody Promotion form) {
        return updateWithImage(id, form, null, false);
    }

    // Update a promotion and optionally replace or remove its image
    @PutMapping(path = "/api/admin/promotions/{id}", consumes = "multipart/form-data")
    @Transactional
    public Promotion updateWithImage(@PathVariable Long id, @Valid @RequestPart("offer") Promotion form,
            @RequestPart(required = false) MultipartFile image,
            @RequestParam(defaultValue = "false") boolean removeImage) {
        if (image != null && removeImage)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose either replacement or removal");
        Promotion current = lock(id);
        form.id = id;
        form.createdAt = current.createdAt;
        form.imageUrl = current.imageUrl;
        if (image != null || removeImage) {
            form.imageUrl = image == null ? null : MEDIA_PREFIX + images.store("promotions", image);
            images.removePromotionAfterCommit(current.imageUrl);
        }
        return save(form);
    }

    // Delete a promotion
    @DeleteMapping("/api/admin/promotions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        Promotion current = lock(id);
        promotions.delete(current);
        images.removePromotionAfterCommit(current.imageUrl);
    }

    private Promotion lock(Long id) {
        return promotions.findLockedById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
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
