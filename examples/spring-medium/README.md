# spring-medium

Proyecto Spring Boot de complejidad media para probar **APKG** (análisis de arquitectura).
Demuestra múltiples contextos acotados, smells de arquitectura y patrones de DI.

## Estructura

### Bounded Context: Users
- `UserController` — REST endpoints bajo `/api/users`
- `UserService` — lógica de usuarios, validación de email único
- `UserRepository` — acceso JPA
- `User` — entidad JPA
- `UserDTO` — DTO de transporte

### Bounded Context: Products
- `ProductController` — REST endpoints bajo `/api/products`
- `ProductService` — CRUD + gestión de stock
- `ProductRepository` — acceso JPA con queries personalizadas
- `Product` — entidad JPA
- `ProductDTO` — DTO de transporte

### Bounded Context: Orders
- `OrderController` ⚠️ **Fat Controller** — 11 métodos, lógica de validación en controlador
- `OrderService` ⚠️ **Fat Service** — orquesta users, products, inventory y notificaciones
- `OrderRepository` — acceso JPA
- `OrderItemRepository` — líneas de pedido
- `Order` — entidad JPA con estado (PENDING → CONFIRMED → SHIPPED → DELIVERED)
- `OrderItem` — línea de pedido
- `OrderDTO` / `OrderItemDTO` / `CreateOrderRequest` — DTOs

### Shared
- `NotificationService` — envía confirmaciones de pedido, cancelaciones, envíos
- `InventoryService` — reserva y libera stock entre Orders y Products

## Smells demostrados

| Smell | Clase | Razón |
|-------|-------|-------|
| Fat Controller | `OrderController` | 11 métodos, validación y stats en capa HTTP |
| Fat Service | `OrderService` | 11 métodos, orquesta 4 dependencias |
| Inestabilidad | `OrderService` | depende de UserService, ProductService, NotificationService, InventoryService |

## Analizar con APKG

```bash
apkg analyze examples/spring-medium --out ./output/spring-medium
```

## Ejecutar (opcional)

```bash
cd examples/spring-medium
mvn spring-boot:run
```

API disponible en http://localhost:8081
