package com.fixkart.demo.Repository;
import com.fixkart.demo.Entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface PromotionRepository extends JpaRepository<Promotion, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<Promotion> findLockedById(Long id);

    List<Promotion> findByActiveTrueAndStartsAtLessThanEqualAndEndsAtGreaterThanOrderByIdAsc(Instant start, Instant end);
}
