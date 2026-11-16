package com.fixkart.demo;

import com.fixkart.demo.Controller.PromotionController;
import com.fixkart.demo.Entity.Promotion;
import com.fixkart.demo.Repository.PromotionRepository;
import com.fixkart.demo.Service.ImageStorage;
import com.fixkart.demo.Service.ProductService;
import com.fixkart.demo.Service.PromotionPricing;
import com.fixkart.demo.config.SecurityConfig;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PromotionController.class)
@Import(SecurityConfig.class)
class PromotionImageTest {
    private static final String OFFER = """
            {"title":"Test offer","discountType":"FIXED","discountValue":25,
             "startsAt":"2026-01-01T00:00:00Z","endsAt":"2027-01-01T00:00:00Z","productIds":[2]}
            """;
    private static final String SAVED = "/promotions/media/saved.jpg";

    @Autowired MockMvc mvc;
    @MockitoBean PromotionRepository promotions;
    @MockitoBean PromotionPricing pricing;
    @MockitoBean ProductService products;
    @MockitoBean ImageStorage images;

    private MockMultipartFile offer() {
        return new MockMultipartFile("offer", "", "application/json", OFFER.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }

    private MockMultipartFile image() {
        return new MockMultipartFile("image", "offer.jpg", "image/jpeg", new byte[]{1});
    }

    @Test
    void uploadRequiresAdminAndCsrf() throws Exception {
        mvc.perform(multipart("/api/admin/promotions").file(offer()).file(image()).with(csrf()))
                .andExpect(status().isUnauthorized());
        mvc.perform(multipart("/api/admin/promotions").file(offer()).file(image()).with(csrf())
                        .with(user("customer").roles("CUSTOMER")))
                .andExpect(status().isForbidden());
        mvc.perform(multipart("/api/admin/promotions").file(offer()).file(image())
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isForbidden());
    }

    @Test
    void multipartCreateReturnsStoredImageReference() throws Exception {
        when(images.store(eq("promotions"), any())).thenReturn("stored.jpg");
        when(promotions.save(any(Promotion.class))).thenAnswer(call -> call.getArgument(0));
        mvc.perform(multipart("/api/admin/promotions").file(offer()).file(image())
                        .with(csrf()).with(user("admin").roles("ADMIN")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.imageUrl").value("/promotions/media/stored.jpg"));
    }

    @Test
    void updateKeepsSavedImageAndSupportsReplacementAndRemoval() throws Exception {
        Promotion existing = new Promotion();
        existing.id = 1L;
        existing.imageUrl = SAVED;
        when(promotions.findLockedById(1L)).thenReturn(Optional.of(existing));
        when(promotions.save(any(Promotion.class))).thenAnswer(call -> call.getArgument(0));
        when(images.store(eq("promotions"), any())).thenReturn("replacement.png");

        mvc.perform(put("/api/admin/promotions/1").contentType("application/json").content(OFFER)
                        .with(csrf()).with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.imageUrl").value(SAVED));
        mvc.perform(multipart(HttpMethod.PUT, "/api/admin/promotions/1").file(offer()).file(image())
                        .with(csrf()).with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imageUrl").value("/promotions/media/replacement.png"));
        mvc.perform(multipart(HttpMethod.PUT, "/api/admin/promotions/1").file(offer()).param("removeImage", "true")
                        .with(csrf()).with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.imageUrl").doesNotExist());
        verify(images, org.mockito.Mockito.times(2)).removePromotionAfterCommit(SAVED);
    }

    @Test
    void storageRejectsInvalidAndOversizedImages() {
        ImageStorage storage = new ImageStorage(".");
        org.junit.jupiter.api.Assertions.assertThrows(org.springframework.web.server.ResponseStatusException.class,
                () -> storage.store("promotions", image()));
        MockMultipartFile oversized = new MockMultipartFile("image", "large.jpg", "image/jpeg",
                new byte[5 * 1024 * 1024 + 1]);
        org.junit.jupiter.api.Assertions.assertThrows(org.springframework.web.server.ResponseStatusException.class,
                () -> storage.store("promotions", oversized));
    }
}
