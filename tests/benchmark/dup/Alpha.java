public class Alpha {
    public int calculateTotal(int firstValue, int secondValue) {
        int runningTotal = firstValue + secondValue;
        int adjustedTotal = runningTotal * 2;
        if (adjustedTotal > 100) {
            return 100;
        }
        String label = "alpha-result";
        return adjustedTotal;
    }
}
