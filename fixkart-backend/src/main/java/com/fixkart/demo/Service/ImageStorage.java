package com.fixkart.demo.Service;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ImageStorage {
    private final Path root;
    public ImageStorage(@Value("${FIXKART_UPLOAD_DIR:uploads}") String root) {
        this.root = Path.of(root).toAbsolutePath().normalize();
    }

    public String store(String folder, MultipartFile file) {
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select an image up to 5 MB");
        String extension = validate(file);
        String name = UUID.randomUUID() + "." + extension;
        Path path = root.resolve(folder).resolve(name);
        try {
            Files.createDirectories(path.getParent());
            var output = Files.newOutputStream(path, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            try (output; var input = file.getInputStream()) {
                input.transferTo(output);
            } catch (IOException error) {
                remove(path);
                throw error;
            }
        } catch (IOException error) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Image could not be saved", error);
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) remove(path);
            }
        });
        return name;
    }

    private String validate(MultipartFile file) {
        try (var input = file.getInputStream(); var image = ImageIO.createImageInputStream(input)) {
            var readers = ImageIO.getImageReaders(image);
            if (readers.hasNext()) {
                var reader = readers.next();
                try {
                    reader.setInput(image);
                    String extension = switch (reader.getFormatName().toLowerCase(java.util.Locale.ROOT)) {
                        case "jpeg", "jpg" -> "jpg";
                        case "png" -> "png";
                        case "webp" -> "webp";
                        default -> "";
                    };
                    int width = reader.getWidth(0), height = reader.getHeight(0);
                    if (!extension.isEmpty() && width > 0 && height > 0 && (long) width * height <= 20_000_000
                            && reader.read(0) != null) return extension;
                } finally { reader.dispose(); }
            }
        } catch (IOException | RuntimeException error) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image", error);
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a valid JPG, PNG or WebP image up to 20 megapixels");
    }

    public ResponseEntity<FileSystemResource> read(String folder, String name, boolean privateImage) {
        Path path = root.resolve(folder).resolve(name);
        if (!name.matches("[a-f0-9-]{36}\\.(jpg|png|webp)") || !Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        String type = name.endsWith(".jpg") ? "jpeg" : name.substring(name.lastIndexOf('.') + 1);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType("image/" + type))
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", "default-src 'none'; sandbox")
                .cacheControl(privateImage ? CacheControl.noStore() : CacheControl.noCache())
                .body(new FileSystemResource(path));
    }

    public void removeProductAfterCommit(String reference) {
        if (reference == null || !reference.matches("/products/media/[a-f0-9-]{36}\\.(jpg|png|webp)")) return;
        Path path = root.resolve("products").resolve(reference.substring("/products/media/".length()));
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { remove(path); }
        });
    }

    public void removePromotionAfterCommit(String reference) {
        String prefix = "/promotions/media/";
        if (reference == null || !reference.startsWith(prefix)) return;
        String name = reference.substring(prefix.length());
        if (!name.matches("[a-f0-9-]{36}\\.(jpg|png|webp)")) return;
        Path path = root.resolve("promotions").resolve(name);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { remove(path); }
        });
    }

    public void removeRepairAfterCommit(String name) {
        if (!name.matches("[a-f0-9-]{36}\\.(jpg|png|webp)")) return;
        Path path = root.resolve("repairs").resolve(name);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { remove(path); }
        });
    }

    private void remove(Path path) {
        try { Files.deleteIfExists(path); }
        catch (IOException error) {
            org.slf4j.LoggerFactory.getLogger(ImageStorage.class).warn("Upload cleanup failed for {}", path, error);
        }
    }
}
