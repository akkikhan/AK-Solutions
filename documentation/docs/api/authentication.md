---
id: authentication
title: Authentication API
sidebar_label: Authentication
---

# Authentication API

## Register User

```
POST /api/auth/register
```

### Request
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

### Response
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "credits": 100
  }
}
```

## Login

```
POST /api/auth/login
```

### Request
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

### Response
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

## Get Current User

```
GET /api/auth/me
```

### Headers
```
Authorization: Bearer YOUR_TOKEN
```

### Response
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "credits": 95,
    "role": "user"
  }
}
```

## Logout

```
POST /api/auth/logout
```

### Response
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```
