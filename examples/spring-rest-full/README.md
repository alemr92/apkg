# spring-rest-full

E-commerce REST API completo para demostrar **APKG** con proyectos de alta complejidad.

## Bounded Contexts

### `auth/` — Autenticación y Cuentas
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `AuthController` | Controller | Register, login, refresh, logout |
| `AuthService` | Service | Validación de credenciales, emisión de tokens |
| `TokenService` | Service | JWT sign/verify/refresh |
| `AccountRepository` | Repository | Persistencia de cuentas de usuario |
| `Account` | Entity | Cuenta con roles (USER, ADMIN) |
| `AuthDTOs` | DTOs | LoginRequest, RegisterRequest, TokenResponse |

### `catalog/` — Catálogo de Productos
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `CatalogController` | Controller | Búsqueda, listado, detalle de productos |
| `CatalogService` | Service | Lógica de catálogo con caché |
| `ProductRepository` | Repository | Queries JPQL, búsqueda full-text |
| `Product` | Entity | Entidad con categoría, stock, rating |
| `Category` | Entity | Categorías de productos |
| `ProductDTO` / `CatalogDTOs` | DTOs | Transporte de datos del catálogo |

### `cart/` — Carrito de Compra
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `CartController` | Controller | Añadir/quitar items, ver carrito |
| `CartService` | Service | Carrito en memoria (Redis en producción) |
| `CartDTOs` | DTOs | CartItem, CartSummary, AddToCartRequest |

### `orders/` — Pedidos y Checkout
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `CheckoutController` | Controller | Checkout, mis pedidos, cancelar |
| `OrderService` | Service | Orquesta cart → payment → email → audit |
| `OrderRepository` | Repository | Consultas de pedidos por estado/fecha |
| `Order` | Entity | Pedido con estado (PENDING → PAID → SHIPPED → DELIVERED) |
| `OrderLine` | Entity | Línea de pedido |
| `OrderDTO` | DTO | Serialización de pedido completo |

### `payment/` — Pagos
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `PaymentController` | Controller | Procesar pago, consultar estado, reembolso |
| `PaymentService` | Service | Abstracción de pasarela (Stripe/Redsys stub) |
| `PaymentStatusDTO` | DTO | Estado de pago |

### `admin/` — Panel de Administración
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `AdminController` | Controller | Stats, health, audit, override de estado |
| `AdminService` | Service | Agrega métricas de múltiples dominios con caché |

### `shared/` — Servicios compartidos
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `EmailService` | Service | Envío de emails transaccionales |
| `AuditService` | Service | Registro de eventos del sistema |

## Smells detectables por APKG

| Smell | Clase | Razón |
|-------|-------|-------|
| Fat Service | `OrderService` | Orquesta cart, payment, email, audit (5 dependencias) |
| Fat Service | `AdminService` | Agrega datos de 3 dominios distintos |
| Inestabilidad | `OrderService` | 5 dependencias salientes, crítico en el flujo |
| Cross-context | `AdminService` | Accede a OrderService y CatalogService directamente |

## Analizar con APKG

```bash
apkg analyze examples/spring-rest-full --out ./output/spring-rest-full
```

## Total: ~28 clases Java en 6 bounded contexts
