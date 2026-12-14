package demo;

import java.io.FileInputStream;
import java.io.InputStream;

public class SafeReader {
    public byte[] loadSafe() throws Exception {
        try (InputStream in = new FileInputStream("data.bin")) {
            return in.readAllBytes();
        }
    }
}
