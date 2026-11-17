package com.fixkart.demo.Controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin-auth")
public class AdminAuthController {
    private final UserDetailsService adminUsers;
    private final PasswordEncoder passwords;
    private final HttpSessionSecurityContextRepository sessions;
    private final String dummyHash;

    public AdminAuthController(UserDetailsService adminUsers, PasswordEncoder passwords,
            HttpSessionSecurityContextRepository sessions) {
        this.adminUsers = adminUsers;
        this.passwords = passwords;
        this.sessions = sessions;
        this.dummyHash = passwords.encode(java.util.UUID.randomUUID().toString());
    }

    public record Credentials(@NotBlank @Size(max = 190) String username,
            @NotBlank @Size(max = 72) String password) {}

    // Sign in an administrator
    @PostMapping("/login")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void login(@Valid @RequestBody Credentials form, HttpServletRequest request, HttpServletResponse response) {
        org.springframework.security.core.userdetails.UserDetails user = null;
        try {
            user = adminUsers.loadUserByUsername(form.username());
        } catch (UsernameNotFoundException ignored) {
            // Check a dummy hash below to keep failure timing similar.
        }
        if (form.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
                || !passwords.matches(form.password(), user == null ? dummyHash : user.getPassword()) || user == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid administrator credentials");
        request.getSession();
        request.changeSessionId();
        var csrf = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrf.setCookiePath("/");
        csrf.saveToken(null, request, response);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                user.getUsername(), null, user.getAuthorities()));
        sessions.saveContext(context, request, response);
    }

    // Get the signed-in administrator
    @GetMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void session() {}
}
