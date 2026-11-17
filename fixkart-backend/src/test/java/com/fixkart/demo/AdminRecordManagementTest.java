package com.fixkart.demo;

import com.fixkart.demo.Controller.ContactMessageController;
import com.fixkart.demo.Controller.CustomerAuthController;
import com.fixkart.demo.Controller.CustomerController;
import com.fixkart.demo.Controller.OrderController;
import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Repository.ContactMessageRepository;
import com.fixkart.demo.Repository.CustomerRepository;
import com.fixkart.demo.Service.CustomerService;
import com.fixkart.demo.Service.OrderService;
import com.fixkart.demo.config.SecurityConfig;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({CustomerAuthController.class, CustomerController.class, ContactMessageController.class, OrderController.class})
@Import({SecurityConfig.class, CustomerService.class})
class AdminRecordManagementTest {
    @Autowired MockMvc mvc;
    @Autowired PasswordEncoder passwords;
    @MockitoBean CustomerRepository customers;
    @MockitoBean ContactMessageRepository messages;
    @MockitoBean OrderService orders;

    @Test
    void deactivationRevokesOldSessionAndRestorationPermitsNewLogin() throws Exception {
        Customer customer = new Customer("Test", "customer@example.com", "0712345678", "Colombo");
        customer.setId(1L);
        customer.setPasswordHash(passwords.encode("TestPassword!"));
        when(customers.findByEmailIgnoreCase(customer.getEmail())).thenReturn(Optional.of(customer));
        when(customers.findById(1L)).thenReturn(Optional.of(customer));
        when(customers.findByIdForCheckout(1L)).thenReturn(Optional.of(customer));

        var session = (MockHttpSession) mvc.perform(login()).andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);
        mvc.perform(patch("/api/customers/1/account-status").with(user("admin").roles("ADMIN")).with(csrf())
                        .contentType("application/json").content("{\"deactivated\":true}"))
                .andExpect(status().isNoContent());
        mvc.perform(login()).andExpect(status().isUnauthorized());

        mvc.perform(patch("/api/customers/1/account-status").with(user("admin").roles("ADMIN")).with(csrf())
                        .contentType("application/json").content("{\"deactivated\":false}"))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/customer-auth/me").session(session)).andExpect(status().isUnauthorized());
        mvc.perform(login()).andExpect(status().isOk());
        verify(customers, never()).delete(any(Customer.class));
    }

    @Test
    void messageDeletionValidatesIdsAndDeletesOnlyConfirmedTargets() throws Exception {
        mvc.perform(delete("/api/admin/contact-messages/7").with(user("admin").roles("ADMIN")).with(csrf()))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/admin/contact-messages/bulk-delete").with(user("admin").roles("ADMIN")).with(csrf())
                        .contentType("application/json").content("{\"ids\":[2,5,2]}"))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/admin/contact-messages/bulk-delete").with(user("admin").roles("ADMIN")).with(csrf())
                        .contentType("application/json").content("{\"ids\":[0]}"))
                .andExpect(status().isBadRequest());
        mvc.perform(delete("/api/admin/contact-messages/0").with(user("admin").roles("ADMIN")).with(csrf()))
                .andExpect(status().isBadRequest());
        verify(messages).deleteAllByIdInBatch(List.of(7L));
        verify(messages).deleteAllByIdInBatch(Set.of(2L, 5L));
        verifyNoMoreInteractions(messages);
    }

    @Test
    void adminMutationsRequireAdminAndCsrf() throws Exception {
        mvc.perform(delete("/api/admin/contact-messages/7").with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/admin/contact-messages/7").with(user("customer").roles("CUSTOMER")).with(csrf()))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/admin/contact-messages/7").with(user("admin").roles("ADMIN")))
                .andExpect(status().isForbidden());
        mvc.perform(patch("/api/orders/1/archive").with(csrf()).contentType("application/json").content("{\"archived\":true}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(patch("/api/customers/1/account-status").with(csrf())
                        .contentType("application/json").content("{\"deactivated\":true}"))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(messages, orders);
    }

    @Test
    void statusCorrectionRequiresAdminCsrfAndValidReason() throws Exception {
        String correction = """
                {"status":"OUT_FOR_DELIVERY","expectedRevision":3,"reason":"Wrong selection","terminalConfirmed":true}
                """;
        String endpoint = "/api/orders/1/status-correction";
        mvc.perform(patch(endpoint).with(csrf()).contentType("application/json").content(correction))
                .andExpect(status().isUnauthorized());
        mvc.perform(patch(endpoint).with(user("customer").roles("CUSTOMER")).with(csrf())
                        .contentType("application/json").content(correction))
                .andExpect(status().isForbidden());
        mvc.perform(patch(endpoint).with(user("admin").roles("ADMIN"))
                        .contentType("application/json").content(correction))
                .andExpect(status().isForbidden());
        mvc.perform(patch(endpoint).with(user("admin").roles("ADMIN")).with(csrf())
                        .contentType("application/json").content(correction.replace("Wrong selection", " ")))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(orders);
        mvc.perform(patch(endpoint).with(user("admin").roles("ADMIN")).with(csrf())
                        .contentType("application/json").content(correction))
                .andExpect(status().isOk());
        verify(orders).correctOrderStatus(1L, 3, "OUT_FOR_DELIVERY", "Wrong selection", true, "admin");
    }

    private org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder login() {
        return post("/api/customer-auth/login").with(csrf()).contentType("application/json")
                .content("{\"email\":\"customer@example.com\",\"password\":\"TestPassword!\"}");
    }
}
