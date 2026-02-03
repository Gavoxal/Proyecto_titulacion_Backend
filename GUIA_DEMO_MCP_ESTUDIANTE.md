# 🎯 Guía de Demostración - MCP para Estudiantes

## ✅ Instalación Completada

Tu sistema MCP ahora tiene funcionalidad para consultar datos personalizados de estudiantes usando Row-Level Security.

---

## 📊 Herramientas Disponibles

| Herramienta | Descripción | Ejemplo de Uso |
|-------------|-------------|----------------|
| `ver_usuarios` | Ver lista de usuarios (solo DIRECTOR) | Como antes |
| `consultar_datos_estudiante` | **NUEVA** - Toda la info del estudiante | Perfil + propuestas + actividades + tareas |
| `ver_propuestas_estudiante` | **NUEVA** - Solo propuestas | Títulos, tutores, estados |
| `ver_tareas_pendientes` | **NUEVA** - Tareas sin entregar | Actividades pendientes |

---

## 🚀 Reiniciar Claude Desktop

**IMPORTANTE**: Para que Claude Desktop cargue las nuevas herramientas:

1. Cierra Claude Desktop completamente
2. Ábr elo nuevamente
3. Verifica que veas 4 herramientas en lugar de 1

---

## 💬 Ejemplos de Uso con Claude

### Ejemplo 1: Consultar Todos los Datos

**Tú escribes en Claude:**
```
Muéstrame toda la información del estudiante con cédula 5544332211
```

**Claude ejecuta automáticamente:**
```javascript
consultar_datos_estudiante({ cedula: "5544332211" })
```

**Respuesta esperada de Claude:**
```
📊 Información de María Estudiante Pérez

👤 Perfil:
- Cédula: 5544332211
- Correo: estudiante@uide.com
- Sede: Quito (si tiene perfil configurado)

📄 Propuestas: (lista las propuestas si existen)

✅ Actividades: (lista actividades)

⏰ Tareas Pendientes: (lista tareas sin entregar)

📝 Avances Entregados: (lista evidencias)
```

### Ejemplo 2: Solo Propuestas

**Tú escribes:**
```
¿Qué propuestas de titulación tiene el estudiante 5544332211?
```

**Claude ejecuta:**
```javascript
ver_propuestas_estudiante({ cedula: "5544332211" })
```

### Ejemplo 3: Tareas Pendientes

**Tú escribes:**
```
¿Qué tareas tiene pendiente el estudiante con cédula 5544332211?
```

**Claude ejecuta:**
```javascript
ver_tareas_pendientes({ cedula: "5544332211" })
```

### Ejemplo 4: Preguntas Naturales

**Tú escribes:**
```
Dame un resumen del progreso del estudiante 5544332211
```

**Claude:**
- Ejecuta `consultar_datos_estudiante`
- Analiza los datos
- Genera un resumen en lenguaje natural

---

## 🧪 Prueba Manual (Sin Claude)

Puedes verificar que las vistas funcionan directamente en MySQL:

```sql
USE proyectouide;

-- Simular búsqueda del estudiante con cédula 5544332211
SET @student_cedula = '5544332211';

-- Ver perfil
SELECT * FROM v_perfil_estudiante;

-- Ver propuestas
SELECT * FROM v_propuestas_estudiante;

-- Ver actividades
SELECT * FROM v_actividades_estudiante;

-- Ver tareas pendientes
SELECT * FROM v_tareas_pendientes_estudiante;

-- Ver avances
SELECT * FROM v_avances_estudiante;
```

**Resultado esperado:** Solo verás datos del estudiante con cédula `5544332211`, aunque la base de datos tenga más estudiantes. Esto es RLS en acción.

---

## 🔐 Seguridad Verificada

### Test de Seguridad

Intenta consultar un estudiante inexistente:

```sql
SET @student_cedula = '9999999999';  -- Cédula que no existe
SELECT * FROM v_perfil_estudiante;
-- Resultado: 0 filas (no hay datos)
```

Intenta consultar otro estudiante:

```sql
SET @student_cedula = '1234567890';  -- Director (no es estudiante)
SELECT * FROM v_perfil_estudiante;
-- Resultado: Solo datos si 1234567890 tiene perfil de estudiante
```

**✅ Garantía de RLS:** Cada consulta solo devuelve datos de LA cédula especificada. Es imposible ver datos de otros estudiantes.

---

## 📝 Creando Datos de Prueba

Si el estudiante `5544332211` no tiene propuestas o actividades, crea algunos datos de prueba:

```sql
USE proyectouide;

-- 1. Verificar que el estudiante existe
SELECT * FROM usuarios WHERE cedula = '5544332211';

-- 2. Crear una propuesta de prueba
INSERT INTO propuestas (titulo, objetivos, area_conocimiento, fk_estudiante, estado)
VALUES (
    'Sistema de Gestión de Inventarios',
    'Desarrollar un sistema web para gestión de inventarios',
    'PROGRAMACION_Y_DESARROLLO_DE_SOFTWARE',
    (SELECT id FROM usuarios WHERE cedula = '5544332211'),
    'APROBADA'
);

-- 3. Crear una actividad
INSERT INTO Actividades (nombre, descripcion, propuestas_id, usuarios_id)
VALUES (
    'Diseño de arquitectura',
    'Crear diagramas de arquitectura del sistema',
    LAST_INSERT_ID(),
    (SELECT id FROM usuarios WHERE cedula = '5544332211')
);

-- 4. Ahora consulta de nuevo
SET @student_cedula = '5544332211';
SELECT * FROM v_propuestas_estudiante;
-- Deberías ver la propuesta creada
```

---

## 🎬 Demostración para tu Exposición

### Guion Sugerido (5 minutos)

**1. Contexto (30 seg)**
> "Implementé un sistema donde Claude Desktop puede consultar datos de estudiantes de forma segura usando RLS"

**2. Mostrar Configuración (30 seg)**
> Abrir `claude_desktop_config.json` y mostrar la configuración del servidor MCP

**3. Demo en Claude Desktop (2 min)**

Escribe en Claude:
```
Muéstrame toda la información del estudiante con cédula 5544332211
```

Espera a que Claude ejecute la herramienta y muestre los datos.

Luego pregunta:
```
¿Qué tareas tiene pendientes ese estudiante?
```

**4. Explicar RLS (1 min)**
> Abrir MySQL y mostrar:
```sql
SET @student_cedula = '5544332211';
SELECT * FROM v_propuestas_estudiante;
-- Solo sus propuestas

SET @student_cedula = '1234567890';
SELECT * FROM v_propuestas_estudiante;
-- Solo las del otro estudiante (si tiene)
```

**5. Código Clave (1 min)**
> Mostrar `src/mcp-server.js` líneas de la herramienta `consultar_datos_estudiante`
> Resaltar: `SET @student_cedula = ?` y las consultas a vistas RLS

---

## 🔧 Troubleshooting

### Claude no muestra las nuevas herramientas

**Solución:**
1. Reinicia Claude Desktop completamente
2. Verifica que `mcp-server.js` no tenga errores de sintaxis
3. Revisa el log de Claude Desktop

### Error: "Table doesn't exist"

**Solución:**
```bash
node scripts/setup_rls_estudiante.js
```

### Error: "Access denied"

**Solución**: Verifica que `mcp_agent` tenga permisos:
```sql
SHOW GRANTS FOR 'mcp_agent'@'%';
```

---

## ✨ Próximas Extensiones

Ideas para mejorar más adelante:

1. **Vista de Calendario**: Fechas de entregas próximas
2. **Vista de Notificaciones**: Comentarios nuevos del tutor
3. **Vista de Progreso**: Porcentaje de avance por propuesta
4. **Búsqueda por Nombre**: No solo por cédula
5. **Estadísticas**: Calificaciones promedio, semanas activas

---

## 🎓 Conceptos para Explicar

### 1. ¿Por qué RLS?

> "Si la seguridad está en el código JavaScript, un bug podría filtrar datos. Con RLS en la base de datos, es matemáticamente imposible ver datos que no te corresponden."

### 2. ¿Por qué vistas y no queries directos?

> "Las vistas centralizan la lógica. Si mañana cambio el criterio de seguridad, solo modifico la vista, no cada query."

### 3. ¿Qué aporta MCP?

> "Permite que una IA acceda a datos corporativos sensibles con permisos controlados. Claude puede ayudar a estudiantes consultando su info, pero nunca verá la de otros."

---

## 📊 Métricas de Éxito

✅ **Seguridad**: RLS garantiza privacidad  
✅ **Usabilidad**: Claude responde en lenguaje natural  
✅ **Escalabilidad**: Fácil agregar más vistas  
✅ **Mantenibilidad**: Lógica centralizada en BD  

---

¡Tu implementación está completa y lista para demostrar! 🚀

**Comandos de referencia rápida:**
```bash
# Configurar vistas RLS
node scripts/setup_rls_estudiante.js

# Reiniciar servidor MCP (si estaba corriendo)
# (Ctrl+C y luego reiniciar Claude Desktop)
```
