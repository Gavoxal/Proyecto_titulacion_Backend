import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

const DB_CONFIG = {
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'proyectouide'
};

// 3 Tutores
const tutores = [
    {
        cedula: '1710234567',
        nombres: 'Charlie',
        apellidos: 'Cárdenas Toledo',
        correo: 'chcardenasto@uide.edu.ec',
        password: 'tutor123'
    },
    {
        cedula: '1720345678',
        nombres: 'Milton',
        apellidos: 'Palacios Morocho',
        correo: 'mipalaciomo@uide.edu.ec',
        password: 'tutor123'
    },
    {
        cedula: '1730456789',
        nombres: 'Wilson',
        apellidos: 'Valverde Jara',
        correo: 'wivalverdeja@uide.edu.ec',
        password: 'tutor123'
    }
];

// 10 Estudiantes
const estudiantes = [
    {
        cedula: '1750111111',
        nombres: 'Ana',
        apellidos: 'García Pérez',
        correo: 'anagarcia@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750222222',
        nombres: 'Carlos',
        apellidos: 'Rodríguez López',
        correo: 'crodriguez@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750333333',
        nombres: 'Diana',
        apellidos: 'Martínez Silva',
        correo: 'dmartinez@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750444444',
        nombres: 'Eduardo',
        apellidos: 'Fernández Mora',
        correo: 'efernandez@uide.edu.ec',
        sede: 'Loja',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750555555',
        nombres: 'Fernanda',
        apellidos: 'González Ruiz',
        correo: 'fgonzalez@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750666666',
        nombres: 'Gabriel',
        apellidos: 'Sánchez Torres',
        correo: 'gsanchez@uide.edu.ec',
        sede: 'Guayaquil',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750777777',
        nombres: 'Helena',
        apellidos: 'Ramírez Castro',
        correo: 'hramirez@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750888888',
        nombres: 'Ignacio',
        apellidos: 'Vargas Ortiz',
        correo: 'ivargas@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1750999999',
        nombres: 'Julia',
        apellidos: 'Morales Díaz',
        correo: 'jmorales@uide.edu.ec',
        sede: 'Cuenca',
        escuela: 'Ingeniería en Sistemas'
    },
    {
        cedula: '1751000000',
        nombres: 'Kevin',
        apellidos: 'Castro Herrera',
        correo: 'kcastro@uide.edu.ec',
        sede: 'Quito',
        escuela: 'Ingeniería en Sistemas'
    }
];

// Propuestas (una por estudiante)
const propuestas = [
    {
        titulo: 'Sistema de Gestión de Inventarios para PYMES',
        objetivos: 'Desarrollar una aplicación web que permita a las pequeñas empresas gestionar su inventario de manera eficiente',
        area: 'PROGRAMACION_Y_DESARROLLO_DE_SOFTWARE',
        tutorIndex: 0 // Charlie Cárdenas
    },
    {
        titulo: 'Aplicación Móvil de Salud Mental con IA',
        objetivos: 'Crear una app móvil que use inteligencia artificial para detectar patrones de ansiedad y depresión',
        area: 'CIENCIA_DE_DATOS_E_INTELIGENCIA_ARTIFICIAL',
        tutorIndex: 1 // Milton Palacios
    },
    {
        titulo: 'Plataforma E-Learning con Gamificación',
        objetivos: 'Desarrollar una plataforma educativa que incorpore elementos de juego para aumentar la motivación',
        area: 'GESTION_DE_LA_INFORMACION_Y_TRANSFORMACION_DIGITAL',
        tutorIndex: 2 // Wilson Valverde
    },
    {
        titulo: 'Sistema de Monitoreo IoT para Agricultura',
        objetivos: 'Implementar sensores IoT para monitorear condiciones de cultivos en tiempo real',
        area: 'INFRAESTRUCTURA_TI_Y_CIBERSEGURIDAD',
        tutorIndex: 0
    },
    {
        titulo: 'Bot de Atención al Cliente con NLP',
        objetivos: 'Desarrollar un chatbot inteligente usando procesamiento de lenguaje natural',
        area: 'CIENCIA_DE_DATOS_E_INTELIGENCIA_ARTIFICIAL',
        tutorIndex: 1
    },
    {
        titulo: 'Marketplace para Artesanos Locales',
        objetivos: 'Crear una plataforma web para conectar artesanos con compradores',
        area: 'INNOVACION_EMPRENDIMIENTO_Y_ETICA_TECNOLOGICA',
        tutorIndex: 2
    },
    {
        titulo: 'Sistema de Seguridad con Reconocimiento Facial',
        objetivos: 'Implementar control de acceso mediante reconocimiento facial en edificios',
        area: 'INFRAESTRUCTURA_TI_Y_CIBERSEGURIDAD',
        tutorIndex: 0
    },
    {
        titulo: 'App de Finanzas Personales con Predicciones',
        objetivos: 'Desarrollar una aplicación que prediga gastos futuros usando Machine Learning',
        area: 'CIENCIA_DE_DATOS_E_INTELIGENCIA_ARTIFICIAL',
        tutorIndex: 1
    },
    {
        titulo: 'Portal Web de Turismo Comunitario',
        objetivos: 'Crear una plataforma que promueva el turismo sostenible en comunidades rurales',
        area: 'GESTION_DE_LA_INFORMACION_Y_TRANSFORMACION_DIGITAL',
        tutorIndex: 2
    },
    {
        titulo: 'Sistema de Rastreo de Vehículos con GPS',
        objetivos: 'Implementar solución de rastreo vehicular en tiempo real para flotas',
        area: 'INFRAESTRUCTURA_TI_Y_CIBERSEGURIDAD',
        tutorIndex: 0
    }
];

// Actividades estándar para cada propuesta
const actividadesPorPropuesta = [
    { nombre: 'Análisis de Requerimientos', descripcion: 'Documentar requerimientos del sistema' },
    { nombre: 'Diseño de Arquitectura', descripcion: 'Diseñar arquitectura y diagramas' },
    { nombre: 'Implementación Módulo', descripcion: 'Desarrollar módulo principal' },
    { nombre: 'Pruebas Unitarias', descripcion: 'Realizar pruebas del sistema' },
    { nombre: 'Documentación', descripcion: 'Elaborar documentación técnica' }
];

async function seedDatosPrueba() {
    console.log('🌱 Iniciando seed de datos de prueba para demostración MCP...\n');

    const connection = await mysql.createConnection(DB_CONFIG);

    try {
        await connection.beginTransaction();

        // ===================================================================
        // 1. CREAR TUTORES
        // ===================================================================
        console.log('👨‍🏫 Creando tutores...');
        const tutorIds = [];

        for (const tutor of tutores) {
            const hashedPassword = await bcrypt.hash(tutor.password, 10);

            // Crear usuario
            const [result] = await connection.execute(
                `INSERT INTO usuarios (cedula, nombres, apellidos, correo_institucional, rol)
                 VALUES (?, ?, ?, ?, 'TUTOR')
                 ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
                [tutor.cedula, tutor.nombres, tutor.apellidos, tutor.correo]
            );
            const tutorId = result.insertId || (await connection.execute(
                'SELECT id FROM usuarios WHERE cedula = ?',
                [tutor.cedula]
            ))[0][0].id;

            tutorIds.push(tutorId);

            // Crear credenciales
            await connection.execute(
                `INSERT INTO auth (username, password, usuario_id)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE password = VALUES(password)`,
                [tutor.correo, hashedPassword, tutorId]
            );

            console.log(`   ✓ ${tutor.nombres} ${tutor.apellidos} - ${tutor.correo}`);
        }

        // ===================================================================
        // 2. CREAR ESTUDIANTES CON PERFILES
        // ===================================================================
        console.log('\n👨‍🎓 Creando estudiantes...');
        const estudianteIds = [];

        for (const estudiante of estudiantes) {
            const hashedPassword = await bcrypt.hash('estudiante123', 10);

            // Crear usuario
            const [result] = await connection.execute(
                `INSERT INTO usuarios (cedula, nombres, apellidos, correo_institucional, rol)
                 VALUES (?, ?, ?, ?, 'ESTUDIANTE')
                 ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
                [estudiante.cedula, estudiante.nombres, estudiante.apellidos, estudiante.correo]
            );
            const estudianteId = result.insertId || (await connection.execute(
                'SELECT id FROM usuarios WHERE cedula = ?',
                [estudiante.cedula]
            ))[0][0].id;

            estudianteIds.push({ id: estudianteId, cedula: estudiante.cedula });

            // Crear credenciales
            await connection.execute(
                `INSERT INTO auth (username, password, usuario_id)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE password = VALUES(password)`,
                [estudiante.correo, hashedPassword, estudianteId]
            );

            // Crear perfil de estudiante
            await connection.execute(
                `INSERT INTO estudiantes_perfil (usuario_id, sede, escuela, periodo_lectivo, ciudad, provincia, pais)
                 VALUES (?, ?, ?, '2024-1', 'Quito', 'Pichincha', 'Ecuador')
                 ON DUPLICATE KEY UPDATE sede = VALUES(sede), escuela = VALUES(escuela)`,
                [estudianteId, estudiante.sede, estudiante.escuela]
            );

            console.log(`   ✓ ${estudiante.nombres} ${estudiante.apellidos} - ${estudiante.correo}`);
        }

        // ===================================================================
        // 3. CREAR PROPUESTAS ASIGNADAS A TUTORES
        // ===================================================================
        console.log('\n📄 Creando propuestas de titulación...');
        const propuestaIds = [];

        for (let i = 0; i < propuestas.length; i++) {
            const propuesta = propuestas[i];
            const estudianteId = estudianteIds[i].id;
            const tutorId = tutorIds[propuesta.tutorIndex];

            const [result] = await connection.execute(
                `INSERT INTO propuestas (titulo, objetivos, area_conocimiento, fk_estudiante, tutor_id, estado, resultado_defensa)
                 VALUES (?, ?, ?, ?, ?, 'APROBADA', 'PENDIENTE')`,
                [propuesta.titulo, propuesta.objetivos, propuesta.area, estudianteId, tutorId]
            );
            const propuestaId = result.insertId;
            propuestaIds.push(propuestaId);

            console.log(`   ✓ "${propuesta.titulo}" asignada a ${tutores[propuesta.tutorIndex].nombres}`);
        }

        // ===================================================================
        // 4. CREAR ACTIVIDADES (TAREAS) PARA CADA PROPUESTA
        // ===================================================================
        console.log('\n✅ Creando actividades/tareas...');

        for (let i = 0; i < propuestaIds.length; i++) {
            const propuestaId = propuestaIds[i];
            const tutorId = tutorIds[propuestas[i].tutorIndex];

            for (const actividad of actividadesPorPropuesta) {
                const [result] = await connection.execute(
                    `INSERT INTO Actividades (nombre, descripcion, propuestas_id, usuarios_id)
                     VALUES (?, ?, ?, ?)`,
                    [actividad.nombre, actividad.descripcion, propuestaId, tutorId]
                );

                const actividadId = result.insertId;

                // Crear evidencias (algunas entregadas, otras pendientes)
                const shouldCreateEvidencia = Math.random() > 0.3; // 70% tienen evidencias

                if (shouldCreateEvidencia) {
                    const estado = Math.random() > 0.5 ? 'ENTREGADO' : 'NO_ENTREGADO';
                    const calificacion = estado === 'ENTREGADO' ? (8 + Math.random() * 2).toFixed(2) : null;

                    await connection.execute(
                        `INSERT INTO Evidencia (semana, contenido, estado, calificacion, Actividades_idActividades)
                         VALUES (?, ?, ?, ?, ?)`,
                        [
                            Math.floor(Math.random() * 12) + 1, // Semana 1-12
                            `Avance de la actividad: ${actividad.nombre}`,
                            estado,
                            calificacion,
                            actividadId
                        ]
                    );
                }
            }

            console.log(`   ✓ 5 actividades creadas para "${propuestas[i].titulo.substring(0, 40)}..."`);
        }

        await connection.commit();

        // ===================================================================
        // RESUMEN
        // ===================================================================
        console.log('\n' + '='.repeat(60));
        console.log('✅ SEED COMPLETADO EXITOSAMENTE\n');
        console.log('📊 RESUMEN:');
        console.log(`   • Tutores creados: ${tutores.length}`);
        console.log(`   • Estudiantes creados: ${estudiantes.length}`);
        console.log(`   • Propuestas creadas: ${propuestas.length}`);
        console.log(`   • Actividades por propuesta: ${actividadesPorPropuesta.length}`);
        console.log(`   • Total actividades: ${propuestas.length * actividadesPorPropuesta.length}`);
        console.log('\n💬 CREDENCIALES PARA TESTING:\n');

        console.log('👨‍🏫 TUTORES:');
        tutores.forEach(t => {
            console.log(`   📧 ${t.correo}`);
            console.log(`   🔑 ${t.password}\n`);
        });

        console.log('👨‍🎓 ESTUDIANTES (todos usan contraseña: estudiante123):');
        estudiantes.slice(0, 3).forEach(e => {
            console.log(`   📧 ${e.correo} (Cédula: ${e.cedula})`);
        });
        console.log(`   ... y ${estudiantes.length - 3} más\n`);

        console.log('🎯 PRUEBA CON CLAUDE DESKTOP:');
        console.log('   "Muéstrame datos del estudiante con cédula 1750111111"');
        console.log('   "¿Qué tareas tiene pendientes el estudiante 1750222222?"');
        console.log('   "Muestra las propuestas del estudiante 1750333333"\n');

        console.log('='.repeat(60));

    } catch (error) {
        await connection.rollback();
        console.error('❌ Error durante el seed:', error.message);
        throw error;
    } finally {
        await connection.end();
    }
}

seedDatosPrueba().catch(console.error);
