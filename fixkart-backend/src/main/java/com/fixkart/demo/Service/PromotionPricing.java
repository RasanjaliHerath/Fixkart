package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Entity.Promotion;
import com.fixkart.demo.Repository.PromotionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PromotionPricing {
    private final PromotionRepository promotions;

    public PromotionPricing(PromotionRepository promotions) { this.promotions = promotions; }

    public List<Promotion> activeOffers() {
        Instant now = Instant.now();
        return promotions.findByActiveTrueAndStartsAtLessThanEqualAndEndsAtGreaterThanOrderByIdAsc(now, now);
    }

    public record Quote(BigDecimal originalTotal, BigDecimal discount, BigDecimal totalPrice) {}

    public Quote quote(Product product, int quantity) {
        BigDecimal unit = product.getPrice();
        BigDecimal best = BigDecimal.ZERO;
        for (Promotion offer : activeOffers()) {
            if (!offer.productIds.contains(product.getId()) && !product.getCategory().equalsIgnoreCase(offer.category)) continue;
            BigDecimal discount = offer.discountType == Promotion.DiscountType.FIXED ? offer.discountValue
                    : unit.multiply(offer.discountValue).movePointLeft(2).setScale(2, RoundingMode.HALF_UP);
            if (discount.compareTo(best) > 0) best = discount.min(unit);
        }
        BigDecimal count = BigDecimal.valueOf(quantity);
        BigDecimal original = unit.multiply(count);
        BigDecimal discount = best.multiply(count);
        return new Quote(original, discount, original.subtract(discount));
    }
}
