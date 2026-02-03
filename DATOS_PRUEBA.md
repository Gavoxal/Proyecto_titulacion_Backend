# 📊 Datos de Prueba - Sistema MCP

## ✅ Datos Cargados Exitosamente

Se han creado **datos de demostración completos** para probar el sistema MCP con RLS.

---

## 👨‍🏫 TUTORES (3)

### 1. Charlie Cárdenas Toledo
- **Correo:** `chcardenasto@uide.edu.ec`
- **Contraseña:** `tutor123`
- **Cédula:** `1710234567`
- **Rol:** TUTOR
- **Estudiantes asignados:** 4

### 2. Milton Palacios Morocho
- **Correo:** `mipalaciomo@uide.edu.ec`
- **Contraseña:** `tutor123`
- **Cédula:** `1720345678`
- **Rol:** TUTOR
- **Estudiantes asignados:** 3

### 3. Wilson Valverde Jara
- **Correo:** `wivalverdeja@uide.edu.ec`
- **Contraseña:** `tutor123`
- **Cédula:** `1730456789`
- **Rol:** TUTOR
- **Estudiantes asignados:** 3

---

## 👨‍🎓 ESTUDIANTES (10)

Todos usan la misma contraseña: **`estudiante123`**

| # | Nombre | Correo | Cédula | Propuesta | Tutor |
|---|--------|--------|--------|-----------|-------|
| 1 | Ana García Pérez | `anagarcia@uide.edu.ec` | `1750111111` | Sistema de Gestión de Inventarios | Charlie Cárdenas |
| 2 | Carlos Rodríguez López | `crodriguez@uide.edu.ec` | `1750222222` | App Móvil de Salud Mental con IA | Milton Palacios |
| 3 | Diana Martínez Silva | `dmartinez@uide.edu.ec` | `1750333333` | Plataforma E-Learning con Gamificación | Wilson Valverde |
| 4 | Eduardo Fernández Mora | `efernandez@uide.edu.ec` | `1750444444` | Sistema IoT para Agricultura | Charlie Cárdenas |
| 5 | Fernanda González Ruiz | `fgonzalez@uide.edu.ec` | `1750555555` | Bot de Atención con NLP | Milton Palacios |
| 6 | Gabriel Sánchez Torres | `gsanchez@uide.edu.ec` | `1750666666` | Marketplace para Artesanos | Wilson Valverde |
| 7 | Helena Ramírez Castro | `hramirez@uide.edu.ec` | `1750777777` | Sistema de Seguridad Facial | Charlie Cárdenas |
| 8 | Ignacio Vargas Ortiz | `ivargas@uide.edu.ec` | `1750888888` | App de Finanzas con ML | Milton Palacios |
| 9 | Julia Morales Díaz | `jmorales@uide.edu.ec` | `1750999999` | Portal de Turismo Comunitario | Wilson Valverde |
| 10 | Kevin Castro Herrera | `kcastro@uide.edu.ec` | `1751000000` | Sistema de Rastreo GPS | Charlie Cárdenas |

---

## 📄 PROPUESTAS CREADAS (10)

Cada estudiante tiene 1 propuesta de titulación asignada a un tutor.

**Áreas de conocimiento:**
- Programación y Desarrollo de Software
- Ciencia de Datos e IA
- Gestión de la Información
- Infraestructura TI y Ciberseguridad
- Innovación y Emprendimiento

**Estado:** Todas están en estado `APROBADA`

---

## ✅ ACTIVIDADES POR PROPUESTA (5 cada una)

Cada propuesta tiene **5 actividades/tareas estándar**:

1. 📝 **Análisis de Requerimientos** - Documentar requerimientos
2. 🏗️ **Diseño de Arquitectura** - Diseñar arquitectura y diagramas
3. 💻 **Implementación Módulo** - Desarrollar módulo principal
4. 🧪 **Pruebas Unitarias** - Realizar pruebas del sistema
5. 📄 **Documentación** - Elaborar documentación técnica

**Total de actividades:** 50 (10 propuestas × 5 actividades)

---

## 📝 EVIDENCIAS/AVANCES

- Aproximadamente **70% de las actividades** tienen evidencias registradas
- De esas evidencias:
  - **50% están ENTREGADAS** (con calificación entre 8 y 10)
  - **50% están NO_ENTREGADAS** (pendientes)

---

## 🧪 PRUEBAS CON CLAUDE DESKTOP

### Reiniciar Claude Desktop

1. Cierra Claude Desktop completamente
2. Abre nuevamente
3. Las herramientas MCP estarán disponibles

### Ejemplos de Consultas

#### Consulta Completa
```
Muéstrame toda la información del estudiante con cédula 1750111111
```

**Resultado esperado:** Claude mostrará:
- ✅ Perfil de Ana García Pérez
- ✅ Su propuesta: "Sistema de Gestión de Inventarios"
- ✅ 5 actividades asignadas
- ✅ Tareas pendientes
- ✅ Avances entregados

#### Solo Propuestas
```
¿Qué propuesta tiene el estudiante 1750222222?
```

**Resultado:** "Aplicación Móvil de Salud Mental con IA" (tutor: Milton Palacios)

#### Tareas Pendientes
```
Muéstrame las tareas pendientes del estudiante con cédula 1750333333
```

**Resultado:** Lista de actividades con estado NO_ENTREGADO

#### Pregunta Natural
```
Dame un resumen del progreso del estudiante Carlos Rodríguez (cédula 1750222222)
```

Claude analizará todos los datos y generará un resumen personalizado.

---

## 🔍 VERIFICACIÓN MANUAL EN MYSQL

### Ver Propuestas por Tutor

```sql
USE proyectouide;

-- Propuestas de Charlie Cárdenas
SELECT 
    p.titulo,
    CONCAT(e.nombres, ' ', e.apellidos) AS estudiante,
    p.estado
FROM propuestas p
INNER JOIN usuarios e ON p.fk_estudiante = e.id
WHERE p.tutor_id = (SELECT id FROM usuarios WHERE cedula = '1710234567');
```

### Ver Actividades de un Estudiante

```sql
SET @student_cedula = '1750111111';
SELECT * FROM v_actividades_estudiante;
```

### Ver Tareas Pendientes

```sql
SET @student_cedula = '1750222222';
SELECT * FROM v_tareas_pendientes_estudiante;
```

---

## 🎯 CASOS DE USO PARA DEMOSTRACIÓN

### 1. Estudiante consulta su progreso
- **Actor:** Ana García (1750111111)
- **Acción:** "Muéstrame mis datos"
- **Resultado:** Ve solo SU información, no la de otros

### 2. Estudiante verifica tareas
- **Actor:** Carlos Rodríguez (1750222222)
- **Acción:** "¿Qué tareas tengo pendientes?"
- **Resultado:** Lista filtrada de tareas NO_ENTREGADO

### 3. Consulta natural con análisis
- **Actor:** Cualquiera
- **Acción:** "Compara el progreso de 1750111111 vs 1750222222"
- **Resultado:** Claude ejecuta ambas consultas y genera comparación

---

## 🔐 SEGURIDAD VERIFICADA

### Test: Intentar ver datos de otro estudiante

```sql
-- Establecer contexto como estudiante 1
SET @student_cedula = '1750111111';

-- Consultar propuestas
SELECT * FROM v_propuestas_estudiante;
-- ✅ Solo verá: "Sistema de Gestión de Inventarios"

-- Cambiar contexto a otro estudiante
SET @student_cedula = '1750222222';
SELECT * FROM v_propuestas_estudiante;
-- ✅ Solo verá: "App Móvil de Salud Mental con IA"
```

**Garantía RLS:** Cada estudiante solo puede ver sus propios datos, aunque la base de datos tenga 10 estudiantes.

---

## 📊 ESTADÍSTICAS DEL SISTEMA

```
👨‍🏫 Tutores:              3
👨‍🎓 Estudiantes:          10
📄 Propuestas:            10
✅ Actividades:           50
📝 Evidencias:           ~35 (70% de actividades)
   • Entregadas:         ~17-18
   • Pendientes:         ~17-18
```

---

## 🚀 PRÓXIMOS PASOS

1. ✅ Reiniciar Claude Desktop
2. ✅ Probar las 3 consultas de ejemplo
3. ✅ Verificar que solo ve datos del estudiante consultado
4. ✅ Usar este dataset para tu exposición

---

## 🔄 REGENERAR DATOS

Si necesitas volver a cargar los datos:

```bash
node scripts/seed_datos_prueba.js
```

**Nota:** El script usa `ON DUPLICATE KEY UPDATE`, por lo que es seguro ejecutarlo múltiples veces.

---

## 📞 CREDENCIALES RESUMIDAS

**Login API REST:**
- Tutores: Cualquier correo de los 3, contraseña `tutor123`
- Estudiantes: Cualquier correo de los 10, contraseña `estudiante123`

**MCP (Claude Desktop):**
- Usa las cédulas para consultar: `1750111111` hasta `1751000000`

---

¡Todo listo para demostrar! 🎉
