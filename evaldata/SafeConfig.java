package demo;

public class SafeConfig {
    public String url() {
        return System.getenv("DB_URL");
    }
    public boolean ssl() {
        return true;
    }
}
