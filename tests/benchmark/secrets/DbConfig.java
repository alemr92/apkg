package demo;

public class DbConfig {
    private static final String password = "S3cure!P@ssw0rd_Xk9Qm2Lp";
    private static final String apiKey = "AKIAIOSFODNN7EXAMPLE";
    public String passwordPolicy() {
        return "password must be rotated every 90 days";
    }
    public String envPassword() {
        return System.getenv("DB_PASSWORD");
    }
}
