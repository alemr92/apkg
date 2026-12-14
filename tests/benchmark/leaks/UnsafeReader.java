package demo;

import java.io.FileInputStream;
import java.io.InputStream;

public class UnsafeReader {
    public byte[] load() throws Exception {
        InputStream in = new FileInputStream("data.bin");
        return in.readAllBytes();
    }
}
