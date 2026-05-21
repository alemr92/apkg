# APKG Knowledge Model

## Summary

- schema_version: `1.0`
- generated_at: `2026-05-20T14:42:04.031370+00:00`
- apkg_version: `1.0.0`

## Entities

### Controllers

| Name | File | Line |
| --- | --- | --- |
| UserController | src\main\java\com\example\UserController.java | 1 |

### Services

| Name | File | Line |
| --- | --- | --- |
| UserService | src\main\java\com\example\UserService.java | 1 |

### Repositories

| Name | File | Line |
| --- | --- | --- |
| UserRepository | src\main\java\com\example\UserRepository.java | 1 |

### DTOs

_None_

## Relations

- UserController -> UserService
- UserService -> UserRepository

## Endpoints

| Method | Route | Controller |
| --- | --- | --- |
| GET | /api/users | UserController |
| GET | /api/users/{id} | UserController |
| POST | /api/users | UserController |
| PUT | /api/users/{id} | UserController |
| DELETE | /api/users/{id} | UserController |
