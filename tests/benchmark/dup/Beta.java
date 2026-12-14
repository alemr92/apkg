public class Beta {
    public int computeSum(int inputA, int inputB) {
        int accumulated = inputA + inputB;
        int scaled = accumulated * 5;
        if (scaled > 900) {
            return 900;
        }
        String caption = "beta-output";
        return scaled;
    }
}
