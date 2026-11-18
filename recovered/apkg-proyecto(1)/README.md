# spring-security

Proyecto Spring Boot con **Spring Security + JWT** para demostrar análisis de autenticación y autorización con **APKG**.

## Estructura (18 clases)

### `auth/` — Autenticación JWT
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `AuthController` | Controller | POST /register, /login, /refresh, GET /me, POST /change-password |
| `AuthService` | Service | Registro, login, refresh de tokens, cambio de contraseña |
| `JwtService` | Service | Generación, validación y extracción de claims JWT |
| `JwtAuthenticationFilter` | Filter | Intercepta requests y valida Bearer token |
| `UserDetailsServiceImpl` | Service | Adapta AppUser a UserDetails de Spring Security |
| `UserRepository` | Repository | Acceso JPA a cuentas de usuario |
| `AppUser` | Entity | Usuario con roles (USER, MODERATOR, ADMIN) |
| `AuthDTOs` | DTOs | LoginRequest, RegisterRequest, TokenResponse, UserResponse |

### `profile/` — Perfiles de Usuario
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `ProfileController` | Controller | GET/PUT perfil propio · GET/DELETE por ID (admin) |
| `ProfileService` | Service | Gestión de perfiles no-credenciales |
| `UserProfileRepository` | Repository | Acceso JPA a perfiles |
| `UserProfile` | Entity | Perfil extendido (bio, avatar, locale, newsletter) |

### `admin/` — Panel de Administración
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `AdminController` | Controller | Listar usuarios, stats, promover a admin, activar/desactivar |
| `AdminService` | Service | Operaciones administrativas sobre usuarios |

### `config/` — Configuración
| Clase | Tipo | Descripción |
|-------|------|-------------|
| `SecurityConfig` | Config | FilterChain, JWT filter, AuthProvider, BCrypt, RBAC |

## Patrones demostrados para APKG

| Patrón | Dónde |
|--------|-------|
| JWT stateless auth | `JwtService` + `JwtAuthenticationFilter` |
| Separación credenciales/perfil | `AppUser` vs `UserProfile` |
| RBAC con `@PreAuthorize` | `ProfileController`, `AdminController` |
| `OncePerRequestFilter` | `JwtAuthenticationFilter` |
| `SecurityFilterChain` moderna | `SecurityConfig` |
| DTO record (Java 16+) | `AuthDTOs` |

## Analizar con APKG

```bash
apkg analyze examples/spring-security --out ./output/spring-security
```

## Ejecutar (opcional)

```bash
cd examples/spring-security
mvn spring-boot:run
# API en http://localhost:8082
```

### Flujo de autenticación

```
POST /api/auth/register  { username, email, password }
→ { accessToken, refreshToken }

POST /api/auth/login     { username, password }
→ { accessToken, refreshToken }

GET  /api/auth/me
Authorization: Bearer <accessToken>
→ { id, username, email, role }

POST /api/auth/refresh   { refreshToken }
→ { accessToken, refreshToken }
```
