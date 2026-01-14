# Sistema de Gestión de Titulación - Backend API

Este documento detalla el progreso y las funcionalidades implementadas en el backend del Sistema de Gestión de Titulación, utilizando **Fastify**, **Prisma** y **MySQL**.

## Progreso del Desarrollo

### Fase 1: Autenticación y Gestión de Usuarios (07 de Enero 2026)
Se implementó la seguridad base del sistema utilizando JWT (JSON Web Tokens) y el CRUD completo de usuarios.

*   **Login**: Autenticación segura devolviendo token.
*   **Usuarios**: Creación, listado y eliminación de usuarios.
*   **Validación**: Uso de Zod para validar entradas.

![Login y Token](capturas_Pantalla/Captura%20de%20pantalla%202026-01-07%20205129.png)
*Prueba de endpoint de Login generando token exitosamente.*

![Listado de Usuarios](capturas_Pantalla/Captura%20de%20pantalla%202026-01-07%20205137.png)
*Endpoint GET /users funcionando.*

![Validación de Datos](capturas_Pantalla/Captura%20de%20pantalla%202026-01-07%20205147.png)
*Validación de campos obligatorios y formato de correo.*

![Swagger UI Inicial](capturas_Pantalla/Captura%20de%20pantalla%202026-01-07%20205200.png)
*Vista inicial de la documentación en Swagger.*

---

### Fase 2: Lógica de Negocio - Propuestas y Avances (13 de Enero 2026)
Se integraron los módulos core del negocio, permitiendo a los estudiantes gestionar sus tesis.

*   **Propuestas**:
    *   Regla de negocio: Máximo 3 propuestas por estudiante.
    *   Validación de estados y áreas de investigación.
*   **Avances**:
    *   Subida de avances semanales.
    *   Calificación por parte de tutores (PATCH).

![Módulos de Negocio](capturas_Pantalla/Captura%20de%20pantalla%202026-01-13%20211642.png)
*Nuevos endpoints para Propuestas y Avances añadidos a Swagger.*

![Endpoints de Estudiantes](capturas_Pantalla/Captura%20de%20pantalla%202026-01-13%20211648.png)
*Rutas específicas para gestión de Estudiantes.*

---

### Fase 3: Roles Académicos y CRUD Completo (13 de Enero 2026)
Implementación final de la gestión para todo el personal académico. Se refactorizó el código para soportar operaciones CRUD (Crear, Leer, Actualizar, Eliminar) genéricas para todos los roles.

*   **Roles Soportados**: Tutores, Directores, Coordinadores, Docentes, Miembros del Comité.
*   **Funcionalidad**:
    *   `POST`: Asignar rol a un usuario existente.
    *   `PUT`: Actualizar asignación.
    *   `DELETE`: Remover rol.

![CRUD de Roles Completo](capturas_Pantalla/Captura%20de%20pantalla%202026-01-13%20214156.png)
*Vista final de Swagger con todos los módulos implementados y documentados.*

## Tecnologías
*   **Core**: Node.js v22, TypeScript.
*   **Framework**: Fastify v5.
*   **Database**: MySQL 8, Prisma ORM.
*   **Docs**: Swagger (OpenAPI 3).
