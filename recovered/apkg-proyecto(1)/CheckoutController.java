package com.example.full.orders;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class CheckoutController {

    private final OrderService orderService;

    public CheckoutController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDTO> myOrders(@AuthenticationPrincipal UserDetails user) {
        Long accountId = extractAccountId(user);
        return orderService.findByAccount(accountId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDTO> getOrder(@PathVariable Long id,
                                              @AuthenticationPrincipal UserDetails user) {
        return orderService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody CheckoutRequest req,
                                       @AuthenticationPrincipal UserDetails user) {
        Long accountId = extractAccountId(user);
        try {
            OrderDTO order = orderService.checkout(req, accountId, user.getUsername());
            return ResponseEntity.status(HttpStatus.CREATED).body(order);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long id,
                                          @AuthenticationPrincipal UserDetails user) {
        Long accountId = extractAccountId(user);
        try {
            return orderService.cancel(id, accountId)
                    .map(o -> ResponseEntity.ok((Object) o))
                    .orElse(ResponseEntity.notFound().build());
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        }
    }

    private Long extractAccountId(UserDetails user) {
        // In real code this would come from JWT claims via a custom principal
        return Long.parseLong(user.getUsername().replaceAll("[^0-9]", "1"));
    }
}
