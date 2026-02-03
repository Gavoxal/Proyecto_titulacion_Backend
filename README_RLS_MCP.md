# 🔐 Row-Level Security (RLS) & 🤖 Model Context Protocol (MCP)
## Sistema de Gestión de Titulación - UIDE

> **Autor:** Fernando Castillo  
> **Proyecto:** API REST con Seguridad a Nivel de Fila y Agente IA  
> **Tecnologías:** Node.js, MySQL, Fastify, Prisma, Claude Desktop

---

## 📋 Tabla de Contenidos

1. [Introducción](#-introducción)
2. [Row-Level Security (RLS)](#-row-level-security-rls)
3. [Model Context Protocol (MCP)](#-model-context-protocol-mcp)
4. [Arquitectura de la Solución](#-arquitectura-de-la-solución)
5. [Demostración Paso a Paso](#-demostración-paso-a-paso)
6. [Casos de Uso](#-casos-de-uso)
7. [Conclusiones](#-conclusiones)

---

## 🎯 Introducción

Este proyecto implementa dos características avanzadas de seguridad y acceso a datos:

### ¿Qué Problema Resuelven?

**Problema 1: Seguridad de Datos**
> Los usuarios no deberían poder ver información que no les corresponde, pero implementar esto en código es propenso a errores.

**Solución: Row-Level Security (RLS)**
> La seguridad se implementa en la base de datos, no en el código de la aplicación.

**Problema 2: Acceso Seguro para Agentes IA**
> Las IAs necesitan acceder a datos corporativos, pero darles acceso total es peligroso.

**Solución: MCP + RLS**
> El agente IA solo puede leer datos a través de vistas protegidas con permisos mínimos.

---

## 🔒 Row-Level Security (RLS)

### ¿Qué es RLS?

**Row-Level Security (Seguridad a Nivel de Fila)** es un mecanismo que filtra automáticamente qué filas de una tabla puede ver cada usuario, basándose en su rol o identidad.

### Implementación en MySQL

Dado que MySQL no tiene RLS nativo (como PostgreSQL), lo implementamos usando:

1. **Variables de sesión** (`@app_current_role`)
2. **Funciones SQL** (`get_app_role()`)
3. **Vistas protegidas** (`v_usuarios_rls`)
4. **Usuario de BD restringido** (`mcp_agent`)

### Arquitectura RLS

```mermaid
graph TB
    subgraph Aplicación
        A[Cliente/IA]
    end
    
    subgraph Base de Datos
        B[1. SET @app_current_role = 'DIRECTOR']
        C[2. SELECT * FROM v_usuarios_rls]
        D[Vista: v_usuarios_rls]
        E[Función: get_app_role]
        F[Tabla: usuarios]
    end
    
    A -->|Conexión| B
    B --> C
    C --> D
    D -->|Filtra usando| E
    E -->|WHERE get_app_role = 'DIRECTOR'| F
    F -->|Solo filas autorizadas| A
    
    style D fill:#90EE90
    style E fill:#87CEEB
    style F fill:#FFB6C1
```

### Código Clave: Vista RLS

**Archivo:** [`scripts/setup_rls.js`](file:///c:/Users/ASUS/Desktop/cuato%20semestre/mildeware/Proyecto_titulacion_UIDE_Backent/Proyecto_titulacion_UIDE_Backent/scripts/setup_rls.js)

```sql
-- 1. Función que lee el rol de la sesión
CREATE FUNCTION get_app_role() RETURNS VARCHAR(50) 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
DETERMINISTIC 
READS SQL DATA
BEGIN
    RETURN @app_current_role;
END;

-- 2. Vista que filtra usuarios según el rol
CREATE VIEW v_usuarios_rls AS
SELECT *
FROM usuarios
WHERE get_app_role() COLLATE utf8mb4_unicode_ci = 'DIRECTOR' COLLATE utf8mb4_unicode_ci;
```

### ¿Cómo Funciona?

#### Escenario 1: Usuario con rol DIRECTOR

```javascript
// 1. Establecer contexto
await connection.execute("SET @app_current_role = ?", ['DIRECTOR']);

// 2. Consultar vista
const [rows] = await connection.execute("SELECT * FROM v_usuarios_rls");

// Resultado: Ve TODOS los usuarios ✅
```

#### Escenario 2: Usuario con rol ESTUDIANTE

```javascript
// 1. Establecer contexto
await connection.execute("SET @app_current_role = ?", ['ESTUDIANTE']);

// 2. Consultar vista
const [rows] = await connection.execute("SELECT * FROM v_usuarios_rls");

// Resultado: No ve NINGÚN usuario ❌ (según lógica de la vista)
```

### Ventajas de RLS

| Aspecto | Sin RLS | Con RLS |
|---------|---------|---------|
| **Seguridad** | Código vulnerable | Motor de BD |
| **Mantenimiento** | Filtros en cada query | Una sola vista |
| **Rendimiento** | Múltiples IFs | Optimización de BD |
| **Auditoría** | Difícil | Centralizada |
| **Errores** | Alto riesgo | Bajo riesgo |

---

## 🤖 Model Context Protocol (MCP)

### ¿Qué es MCP?

**Model Context Protocol** es un protocolo estándar desarrollado por Anthropic para que las IAs (como Claude) puedan:

- 🔧 **Usar herramientas** (Tools)
- 📊 **Acceder a datos** controlados
- 🔐 **Ejecutar operaciones** de forma segura

### Arquitectura MCP

```mermaid
sequenceDiagram
    participant Claude as 🧠 Claude Desktop
    participant MCP as 🚀 MCP Server<br/>(Node.js)
    participant Auth as 🔐 Usuario: mcp_agent
    participant Vista as 📊 Vista: v_usuarios_rls
    participant DB as 💾 MySQL
    
    Claude->>MCP: "Muéstrame usuarios como DIRECTOR"
    MCP->>MCP: Parsea parámetro: rol_simulado = "DIRECTOR"
    MCP->>Auth: Conecta como mcp_agent (solo lectura)
    Auth->>DB: SET @app_current_role = 'DIRECTOR'
    Auth->>Vista: SELECT * FROM v_usuarios_rls
    Vista->>Vista: Evalúa get_app_role() = 'DIRECTOR'
    Vista->>DB: Filtra usuarios
    DB->>Vista: Devuelve filas autorizadas
    Vista->>Auth: Resultados filtrados
    Auth->>MCP: Rows[]
    MCP->>Claude: JSON con usuarios
    Claude->>Claude: "Aquí están los 5 usuarios..."
```

### Servidor MCP

**Archivo:** [`src/mcp-server.js`](file:///c:/Users/ASUS/Desktop/cuato%20semestre/mildeware/Proyecto_titulacion_UIDE_Backent/Proyecto_titulacion_UIDE_Backent/src/mcp-server.js)

#### 1. Configuración Segura

```javascript
// Usuario de BD con permisos MÍNIMOS
const DB_CONFIG = {
    host: 'localhost',
    user: 'mcp_agent',         // ⚠️ NO es root
    password: 'Agent_Secret_Pass_123!',
    database: 'proyectouide'
};

// Permisos del usuario mcp_agent:
// ✅ SELECT en v_usuarios_rls (solo)
// ✅ EXECUTE en get_app_role()
// ❌ NO puede: INSERT, UPDATE, DELETE
// ❌ NO puede: ver tabla 'usuarios' directamente
```

#### 2. Herramientas Expuestas

```javascript
{
    name: "ver_usuarios",
    description: "Consulta usuarios con RLS aplicado",
    inputSchema: {
        properties: {
            rol_simulado: {
                type: "string",
                enum: ["DIRECTOR", "ESTUDIANTE", "TUTOR"]
            }
        }
    }
}
```

#### 3. Ejecución con RLS

```javascript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { rol_simulado } = request.params.arguments;
    
    const connection = await mysql.createConnection(DB_CONFIG);
    
    // ⭐ AQUÍ SE APLICA RLS
    await connection.execute("SET @app_current_role = ?", [rol_simulado]);
    const [rows] = await connection.execute("SELECT * FROM v_usuarios_rls");
    
    return { content: [{ type: "text", text: JSON.stringify(rows, null, 2) }] };
});
```

### Transporte: STDIO

El servidor usa **STDIO** (Standard Input/Output) para comunicarse con Claude Desktop:

```javascript
const transport = new StdioServerTransport();
await server.connect(transport);
```

**¿Por qué STDIO y no HTTP?**

| STDIO | HTTP/REST |
|-------|-----------|
| ✅ Más seguro (sin puerto expuesto) | ❌ Puerto público |
| ✅ Comunicación directa con Claude | ❌ Requiere autenticación extra |
| ✅ Nativo de MCP SDK | ⚠️ No es el protocolo estándar MCP |

---

## 🏗️ Arquitectura de la Solución

### Stack Tecnológico

```
┌─────────────────────────────────────────────────┐
│          🧠 Claude Desktop (Cliente)            │
└─────────────────┬───────────────────────────────┘
                  │ STDIO (MCP Protocol)
┌─────────────────▼───────────────────────────────┐
│     🚀 MCP Server (src/mcp-server.js)           │
│     - SDK: @modelcontextprotocol/sdk            │
│     - Transport: StdioServerTransport           │
└─────────────────┬───────────────────────────────┘
                  │ MySQL2 Connection
┌─────────────────▼───────────────────────────────┐
│          🔐 Usuario: mcp_agent                  │
│          Permisos: SELECT (solo vistas)         │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│       📊 Vista: v_usuarios_rls                  │
│       ├─ Usa: get_app_role()                    │
│       └─ Filtra: WHERE rol = get_app_role()     │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────┐
│         💾 MySQL Database: proyectouide         │
│         Tabla: usuarios                         │
└─────────────────────────────────────────────────┘
```

### Flujo de Datos Completo

```mermaid
flowchart TD
    A[Usuario solicita datos en Claude] --> B{MCP Server}
    B --> C[Valida parámetros con Zod]
    C --> D[Conecta como mcp_agent]
    D --> E[SET @app_current_role = 'ROL']
    E --> F[SELECT * FROM v_usuarios_rls]
    F --> G{Vista evalúa get_app_role}
    G -->|rol = DIRECTOR| H[Devuelve TODOS los usuarios]
    G -->|rol != DIRECTOR| I[Devuelve 0 usuarios]
    H --> J[Retorna JSON a Claude]
    I --> J
    J --> K[Claude muestra resultados al usuario]
```

---

## 🎬 Demostración Paso a Paso

### Preparación del Ambiente

#### 1. Instalar Dependencias
```bash
npm install
```

#### 2. Configurar Base de Datos
```bash
# Crear estructura de tablas
npm run db:migrate

# Configurar RLS (usuario, función, vista)
node scripts/setup_rls.js

# Insertar usuarios de prueba
node scripts/seed_usuarios.js
```

#### 3. Iniciar API REST
```bash
npm run dev
# Server running at http://localhost:3000
```

### Demostración 1: RLS en Acción (Sin IA)

Puedes simular RLS directamente en MySQL:

```sql
USE proyectouide;

-- Como DIRECTOR (ve todo)
SET @app_current_role = 'DIRECTOR';
SELECT * FROM v_usuarios_rls;
-- Resultado: 5 usuarios ✅

-- Como ESTUDIANTE (no ve nada según lógica actual)
SET @app_current_role = 'ESTUDIANTE';
SELECT * FROM v_usuarios_rls;
-- Resultado: 0 usuarios ❌
```

### Demostración 2: MCP Server + Claude Desktop

#### Paso 1: Configurar Claude Desktop

Editar: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "Agent RLS": {
      "command": "C:\\Program Files\\nodejs\\node.exe",
      "args": [
        "C:\\Users\\ASUS\\Desktop\\cuato semestre\\mildeware\\Proyecto_titulacion_UIDE_Backent\\Proyecto_titulacion_UIDE_Backent\\src\\mcp-server.js"
      ]
    }
  }
}
```

#### Paso 2: Reiniciar Claude Desktop

1. Cerrar Claude Desktop completamente
2. Abrir nuevamente
3. Verificar que "Agent RLS" aparezca en herramientas

#### Paso 3: Probar con Claude

**En el chat de Claude Desktop, escribe:**

```
Usa la herramienta ver_usuarios con rol_simulado DIRECTOR
```

**Respuesta esperada de Claude:**
```json
[
  {
    "id": 1,
    "cedula": "1234567890",
    "nombres": "Director",
    "apellidos": "Sistema",
    "correo_institucional": "director@uide.com",
    "rol": "DIRECTOR"
  },
  {
    "id": 2,
    "cedula": "0987654321",
    "nombres": "Coordinador",
    "apellidos": "Sistema",
    "correo_institucional": "coordinador@uide.com",
    "rol": "COORDINADOR"
  },
  ...
]
```

**Ahora prueba con rol ESTUDIANTE:**

```
Usa la herramienta ver_usuarios con rol_simulado ESTUDIANTE
```

**Respuesta esperada:**
```json
[]
```
*(Lista vacía porque la vista solo permite ver usuarios si eres DIRECTOR)*

### Demostración 3: Comparación Directa

| Consulta | Como DIRECTOR | Como ESTUDIANTE |
|----------|---------------|-----------------|
| `v_usuarios_rls` | 5 usuarios | 0 usuarios |
| `usuarios` (tabla directa) | ❌ Error: No permit | ❌ Error: No permit |

---

## 💼 Casos de Uso

### 1. Estudiante Consulta Sus Datos

**Extensión futura de la vista:**
```sql
CREATE VIEW v_usuarios_rls AS
SELECT *
FROM usuarios
WHERE 
    get_app_role() = 'DIRECTOR'  -- Admin ve todo
    OR (get_app_role() = 'ESTUDIANTE' AND id = get_user_id()); -- Solo sus datos
```

**Beneficio:** El estudiante nunca puede ver datos de otros estudiantes, ni aunque hackee el código.

### 2. Tutor Consulta Sus Estudiantes Asignados

```sql
CREATE VIEW v_estudiantes_tutor_rls AS
SELECT e.*
FROM usuarios e
INNER JOIN propuestas p ON p.fk_estudiante = e.id
WHERE 
    get_app_role() = 'DIRECTOR'  -- Admin ve todos
    OR (get_app_role() = 'TUTOR' AND p.tutor_id = get_user_id());
```

### 3. Claude Genera Reportes Automáticos

**Prompt del usuario:**
> "Claude, dame un resumen de cuántos usuarios hay por rol"

**Claude ejecuta:**
```javascript
ver_usuarios({ rol_simulado: "DIRECTOR" })
```

**Claude responde:**
> Hay 5 usuarios en total:
> - 1 Director
> - 1 Coordinador
> - 1 Tutor
> - 1 Estudiante
> - 1 Comité

---

## 📊 Ventajas de Esta Implementación

### Seguridad Multinivel

```
Capa 1: Autenticación (JWT en API REST)
    ↓
Capa 2: Autorización (Middleware de roles)
    ↓
Capa 3: RLS (Filtrado automático en BD)
    ↓
Capa 4: Usuario restringido (mcp_agent con SELECT solo)
```

### Comparación con Enfoque Tradicional

| Aspecto | Enfoque Tradicional | Nuestra Implementación |
|---------|---------------------|------------------------|
| **Filtrado** | `WHERE userId = ?` en cada query | Automático en vista |
| **Riesgo de bypass** | Alto (olvidar WHERE) | Bajo (imposible omitir) |
| **Código duplicado** | Sí (en cada controlador) | No (centralizado) |
| **Testing** | Complejo | Simple (prueba la vista) |
| **Mantenimiento** | Difícil (muchos lugares) | Fácil (un solo lugar) |

---

## 🎓 Conceptos Clave para la Exposición

### 1. RLS (Row-Level Security)

**Definición en 1 frase:**
> "Un mecanismo que automáticamente filtra qué filas de datos puede ver cada usuario, basándose en su identidad o rol, implementado a nivel de base de datos."

**Analogía:**
> Es como tener un bibliotecario invisible que solo te entrega los libros que tienes permiso de leer, sin importar qué libro pidas.

### 2. MCP (Model Context Protocol)

**Definición en 1 frase:**
> "Un protocolo estándar que permite a las IAs interactuar de forma segura con herramientas y datos corporativos, con permisos controlados."

**Analogía:**
> Es como darle a un asistente humano acceso a tu CRM, pero solo de lectura y con filtros según su rol.

### 3. Usuario de BD Restringido

**¿Por qué `mcp_agent` y no `root`?**

| Aspecto | root | mcp_agent |
|---------|------|-----------|
| Permisos | TODO | SELECT (solo vistas) |
| Riesgo | 🔴 Puede borrar BD | 🟢 Solo lee |
| Seguridad | ❌ Peligroso | ✅ Seguro |

**Principio de Privilegio Mínimo:**
> Dar solo los permisos estrictamente necesarios, nada más.

---

## 🔧 Scripts Disponibles

### Desarrollo
```bash
npm run dev          # Iniciar API en modo desarrollo
npm run start        # Iniciar API en producción
```

### Base de Datos
```bash
npm run db:migrate   # Ejecutar migraciones de Prisma
npm run db:studio    # Abrir Prisma Studio (GUI)
```

### RLS y Usuarios
```bash
node scripts/setup_rls.js      # Configurar Row-Level Security
node scripts/seed_usuarios.js  # Insertar usuarios de prueba
```

### MCP
```bash
npm run mcp          # Iniciar servidor MCP (para Claude Desktop)
```

---

## 📚 Tecnologías Utilizadas

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Node.js** | 24.x | Runtime JavaScript |
| **Fastify** | 5.x | Framework web (más rápido que Express) |
| **Prisma** | 5.x | ORM para MySQL |
| **MySQL** | 8.0 | Base de datos relacional |
| **Bcrypt** | 6.x | Hash de contraseñas |
| **Zod** | 4.x | Validación de schemas |
| **@modelcontextprotocol/sdk** | 1.25.x | SDK oficial de MCP |
| **JWT** | 10.x | Autenticación con tokens |

---

## 🎯 Conclusiones

### Logros del Proyecto

1. ✅ **RLS Implementado** usando vistas y funciones MySQL
2. ✅ **Servidor MCP Funcional** conectado a Claude Desktop
3. ✅ **Seguridad en Capas** (Auth + Autorización + RLS)
4. ✅ **Usuario Restringido** con permisos mínimos
5. ✅ **Carga Masiva** de estudiantes desde Excel

### Beneficios Demostrados

- **Seguridad:** Los datos están protegidos incluso si el código tiene bugs
- **Escalabilidad:** Fácil agregar más roles y vistas
- **IA Segura:** Claude puede consultar datos sin riesgo
- **Mantenibilidad:** Lógica centralizada en la base de datos

### Próximos Pasos (Mejoras Futuras)

1. Extender RLS a más vistas (propuestas, actividades, etc.)
2. Agregar más herramientas MCP (crear_propuesta, etc.)
3. Implementar caché para mejorar performance
4. Logs de auditoría de accesos RLS

---

## 📞 Contacto

**Estudiante:** Fernando Castillo  
**Institución:** Universidad Internacional del Ecuador (UIDE)  
**Proyecto:** Sistema de Gestión de Titulación  

---

## 📄 Licencia

Este proyecto es parte de un trabajo académico.

---

**¡Gracias por revisar este proyecto! 🚀**

Para más información, consulta la [documentación técnica](http://localhost:3000/documentation) de la API.
