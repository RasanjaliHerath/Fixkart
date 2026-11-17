package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.ContactMessage;
import com.fixkart.demo.Repository.ContactMessageRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class ContactMessageController {
    private final ContactMessageRepository messages;
    private final Map<String, Integer> submissions = new HashMap<>();
    private long window;

    public ContactMessageController(ContactMessageRepository messages) {
        this.messages = messages;
    }

    public record Submission(@NotBlank @Size(max=120) String name,
            @NotBlank @Email @Size(max=190) String email,
            @NotBlank @Size(max=160) String subject,
            @NotBlank @Size(max=4000) String message) {}
    public record StatusUpdate(@NotNull ContactMessage.Status status) {}

    // Submit a contact message
    @PostMapping("/api/contact")
    @ResponseStatus(HttpStatus.CREATED)
    public void submit(@Valid @RequestBody Submission entry, HttpServletRequest request) {
        limit(request.getRemoteAddr());
        var message = new ContactMessage();
        message.name = entry.name().strip();
        message.email = entry.email().strip();
        message.subject = entry.subject().strip();
        message.message = entry.message().strip();
        message.submittedAt = Instant.now();
        messages.save(message);
    }

    private synchronized void limit(String address) {
        long current = Instant.now().getEpochSecond() / 600;
        if (window != current) {
            submissions.clear();
            window = current;
        }
        if (submissions.getOrDefault(address, 0) >= 5 ||
                (!submissions.containsKey(address) && submissions.size() >= 1000))
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Try again in a few minutes");
        submissions.merge(address, 1, Integer::sum);
    }

    // List contact messages by page and status
    @GetMapping("/api/admin/contact-messages")
    public Page<ContactMessage> list(@RequestParam(required=false) ContactMessage.Status status,
            @RequestParam(defaultValue="0") @Min(0) @Max(100000) int page) {
        var request = PageRequest.of(page, 20, Sort.by(Sort.Direction.DESC, "id"));
        return status == null ? messages.findAll(request) : messages.findByStatus(status, request);
    }

    public record DeleteMessages(@NotEmpty @Size(max = 100) java.util.Set<@NotNull @Positive Long> ids) {}

    // Delete a contact message
    @DeleteMapping("/api/admin/contact-messages/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @org.springframework.transaction.annotation.Transactional
    public void delete(@PathVariable @Positive Long id) {
        messages.deleteAllByIdInBatch(java.util.List.of(id));
    }

    // Delete selected contact messages
    @PostMapping("/api/admin/contact-messages/bulk-delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @org.springframework.transaction.annotation.Transactional
    public void deleteSelected(@Valid @RequestBody DeleteMessages selection) {
        messages.deleteAllByIdInBatch(selection.ids());
    }

    // Update a contact message status
    @PatchMapping("/api/admin/contact-messages/{id}/status")
    @org.springframework.transaction.annotation.Transactional
    public ContactMessage update(@PathVariable Long id, @Valid @RequestBody StatusUpdate update) {
        var message = messages.findLockedById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        message.status = update.status();
        return messages.save(message);
    }
}
