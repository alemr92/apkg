package demo;

import java.util.List;

public class OrderService {
    private final OrderRepository orders;
    private final UserRepository users;

    public OrderService(OrderRepository orders, UserRepository users) {
        this.orders = orders;
        this.users = users;
    }

    public int totalForUser(long userId) {
        int total = 0;
        for (long orderId : orders.findIdsByUser(userId)) {
            total += orders.findById(orderId).amount();
        }
        return total;
    }

    public List<User> allUsers() {
        return users.findAll();
    }

    public int countActive() {
        int count = 0;
        for (User u : users.findAll()) {
            count++;
        }
        return count;
    }

    public User byId(long id) {
        return users.findById(id);
    }
}
