package com.fixkart.demo.Repository;

import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Entity.WishlistItem;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    @Query("select w.product from WishlistItem w where w.customer.id = :customerId order by w.id desc")
    List<Product> findProducts(@Param("customerId") Long customerId);

    Optional<WishlistItem> findByCustomerIdAndProductId(Long customerId, Long productId);
}
