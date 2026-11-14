package com.fixkart.demo.Repository;
import com.fixkart.demo.Entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface PromotionRepository extends JpaRepository<Promotion, Long> {
    List<Promotion> findByActiveTrueAndStartsAtLessThanEqualAndEndsAtGreaterThanOrderByIdAsc(Instant start, Instant end);
}
