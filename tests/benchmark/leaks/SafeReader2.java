package demo;

public class SafeReader2 {
    public String readSafe() throws Exception {
        try (java.io.BufferedReader br = new java.io.BufferedReader(new java.io.FileReader("n.txt"))) {
            return br.readLine();
        }
    }
}
