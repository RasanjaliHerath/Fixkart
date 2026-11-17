package com.fixkart.demo.config;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.beans.factory.annotation.Value;
import java.util.List;

@Configuration
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origin:http://localhost:5173}") String allowedOrigin) {
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(List.of(allowedOrigin));
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-XSRF-TOKEN"));
        cors.setAllowCredentials(true);
        cors.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cors);
        return source;
    }

    @Bean
    UserDetailsService adminUsers(Environment environment, PasswordEncoder encoder) {
        String username = environment.getProperty("ADMIN_USERNAME");
        String password = environment.getProperty("ADMIN_PASSWORD");
        if ((username == null || username.isBlank()) && (password == null || password.isBlank())) {
            return new InMemoryUserDetailsManager();
        }
        if (username == null || username.isBlank() || password == null || password.length() < 12) {
            throw new IllegalStateException("Set both ADMIN_USERNAME and ADMIN_PASSWORD (at least 12 characters)");
        }
        return new InMemoryUserDetailsManager(User.withUsername(username.trim())
                .password(encoder.encode(password)).roles("ADMIN").build());
    }

    @Bean
    @org.springframework.core.annotation.Order(1)
    SecurityFilterChain customerSecurity(HttpSecurity http, org.springframework.beans.factory.ObjectProvider<com.fixkart.demo.Repository.CustomerRepository> customers) throws Exception {
        CookieCsrfTokenRepository csrfRepository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepository.setCookiePath("/");
        return http.securityMatchers(matchers -> matchers
                        .requestMatchers("/api/customer-auth/**", "/api/checkout", "/api/checkout/**", "/api/repair-bookings", "/api/repair-bookings/**", "/api/customer-addresses", "/api/customer-addresses/**", "/api/wishlist", "/api/wishlist/**")
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/orders/my")
                        .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/api/orders/my"))
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.csrfTokenRepository(csrfRepository)
                        .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
                .requestCache(cache -> cache.disable())
                .exceptionHandling(errors -> errors.authenticationEntryPoint(
                        new org.springframework.security.web.authentication.HttpStatusEntryPoint(org.springframework.http.HttpStatus.UNAUTHORIZED)))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(org.springframework.http.HttpMethod.POST,
                                "/api/customer-auth/register", "/api/customer-auth/login").permitAll()
                        .anyRequest().hasRole("CUSTOMER"))
                .addFilterBefore(new org.springframework.web.filter.OncePerRequestFilter() {
                    @Override
                    protected void doFilterInternal(jakarta.servlet.http.HttpServletRequest request,
                            jakarta.servlet.http.HttpServletResponse response, jakarta.servlet.FilterChain chain)
                            throws jakarta.servlet.ServletException, java.io.IOException {
                        var holder = org.springframework.security.core.context.SecurityContextHolder.getContext();
                        var auth = holder.getAuthentication();
                        if (auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_CUSTOMER"))) {
                            var customer = customers.getObject().findById(Long.valueOf(auth.getName()));
                            if (customer.isEmpty() || customer.get().isDeactivated() ||
                                    !java.util.Objects.equals(customer.get().getSessionVersion(), auth.getDetails())) {
                                holder.setAuthentication(null);
                                new org.springframework.security.web.context.HttpSessionSecurityContextRepository()
                                        .saveContext(holder, request, response);
                            }
                        }
                        chain.doFilter(request, response);
                    }
                }, org.springframework.security.web.authentication.AnonymousAuthenticationFilter.class)
                .logout(logout -> logout.logoutUrl("/api/customer-auth/logout").deleteCookies("JSESSIONID")
                        .logoutSuccessHandler((request, response, authentication) -> response.setStatus(204)))
                .build();
    }

    @Bean
    org.springframework.security.web.context.HttpSessionSecurityContextRepository adminSessionRepository() {
        var repository = new org.springframework.security.web.context.HttpSessionSecurityContextRepository();
        repository.setSpringSecurityContextKey("FIXKART_ADMIN_CONTEXT");
        return repository;
    }

    @Bean
    @org.springframework.core.annotation.Order(2)
    SecurityFilterChain apiSecurity(HttpSecurity http, org.springframework.security.web.context.HttpSessionSecurityContextRepository adminSessionRepository) throws Exception {
        CookieCsrfTokenRepository csrfRepository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepository.setCookiePath("/");
        return http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.csrfTokenRepository(csrfRepository)
                        .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
                .securityContext(context -> context.securityContextRepository(adminSessionRepository))
                .requestCache(cache -> cache.disable())
                .logout(logout -> logout.logoutUrl("/api/admin-auth/logout")
                        .invalidateHttpSession(false)
                        .addLogoutHandler((request, response, authentication) -> adminSessionRepository.saveContext(
                                org.springframework.security.core.context.SecurityContextHolder.createEmptyContext(), request, response))
                        .logoutSuccessHandler((request, response, authentication) -> response.setStatus(204)))
                .authorizeHttpRequests(auth -> auth
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/csrf", "/api/promotions", "/api/promotions/quote", "/api/promotions/media/*").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/products", "/api/products/**").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/admin-auth/login", "/api/contact").permitAll()
                        .anyRequest().hasRole("ADMIN"))
                .httpBasic(Customizer.withDefaults())
                .build();
    }
}
