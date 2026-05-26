package com.example.full.shared;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.logging.Logger;

/**
 * AuditService — registra eventos relevantes del sistema para trazabilidad.
 * In-memory para la demo; en producción persistiría en BD o enviaría a un bus.
 */
@Service
public class AuditService {

    private static final Logger log = Logger.getLogger(AuditService.class.getName());
    private final List<AuditEntry> entries = Collections.synchronizedList(new ArrayList<>());

    public void record(String event, Long actorId, String detail) {
        AuditEntry entry = new AuditEntry(event, actorId, detail, LocalDateTime.now());
        entries.add(entry);
        log.info(String.format("AUDIT event=%s actor=%s detail=%s", event, actorId, detail));
    }

    public List<AuditEntry> getRecent(int limit) {
        int from = Math.max(0, entries.size() - limit);
        return new ArrayList<>(entries.subList(from, entries.size()));
    }

    public long count() {
        return entries.size();
    }

    public record AuditEntry(String event, Long actorId, String detail, LocalDateTime timestamp) {}
}
