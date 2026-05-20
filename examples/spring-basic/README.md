# spring-basic

Proyecto Spring Boot mínimo para probar **APKG** (análisis de arquitectura).

## Estructura

- `UserController` — `@RestController`, endpoints REST bajo `/api/users`
- `UserService` — `@Service`, lógica de negocio
- `UserRepository` — `@Repository`, acceso a datos JPA

## Analizar con APKG

Desde la raíz del repositorio APKG:

```bash
apkg analyze examples/spring-basic --out ./output/spring-basic
```

## Ejecutar (opcional)

```bash
cd examples/spring-basic
mvn spring-boot:run
```
