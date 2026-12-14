package demo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "accounts")
public class Account {
    @Id
    private Long id;
    @Column(name = "email_address", nullable = false)
    private String email;
    @Column(name = "created_at")
    private String createdAt;
    @Column(name = "legacy_flag")
    private String legacyFlag;
}
