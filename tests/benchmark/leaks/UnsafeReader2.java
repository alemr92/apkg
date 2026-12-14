package demo;

public class UnsafeReader2 {
    public String readName() throws Exception {
        java.io.BufferedReader br = new java.io.BufferedReader(new java.io.FileReader("n.txt"));
        return br.readLine();
    }
}
