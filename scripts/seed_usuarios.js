import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

// Configuración de conexión (igual que .env)
const DB_CONFIG = {
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'proyectouide'
};

// Usuarios de prueba para cada rol
const usuariosPrueba = [
    {
        cedula: '1234567890',
        nombres: 'Director',
        apellidos: 'Sistema',
        correo: 'director@uide.com',
        rol: 'DIRECTOR',
        password: 'director123'
    },
    {
        cedula: '0987654321',
        nombres: 'Coordinador',
        apellidos: 'Sistema',
        correo: 'coordinador@uide.com',
        rol: 'COORDINADOR',
        password: 'coordinador123'
    },
    {
        cedula: '1122334455',
        nombres: 'Juan',
        apellidos: 'Tutor López',
        correo: 'tutor@uide.com',
        rol: 'TUTOR',
        password: 'tutor123'
    },
    {
        cedula: '5544332211',
        nombres: 'María',
        apellidos: 'Estudiante Pérez',
        correo: 'estudiante@uide.com',
        rol: 'ESTUDIANTE',
        password: 'estudiante123'
    },
    {
        cedula: '9988776655',
        nombres: 'Carlos',
        apellidos: 'Comité Gómez',
        correo: 'comite@uide.com',
        rol: 'COMITE',
        password: 'comite123'
    }
];

async function seedUsuarios() {
    console.log('🌱 Iniciando seed de usuarios de prueba...\n');

    const connection = await mysql.createConnection(DB_CONFIG);

    try {
        for (const userData of usuariosPrueba) {
            console.log(`📝 Procesando: ${userData.correo} (${userData.rol})`);

            // Verificar si el usuario ya existe
            const [existing] = await connection.execute(
                'SELECT id FROM usuarios WHERE cedula = ? OR correo_institucional = ?',
                [userData.cedula, userData.correo]
            );

            let usuarioId;

            if (existing.length > 0) {
                // Usuario existe, actualizar
                usuarioId = existing[0].id;
                console.log(`   ↪️  Usuario ya existe, actualizando...`);

                await connection.execute(
                    `UPDATE usuarios 
                     SET nombres = ?, apellidos = ?, correo_institucional = ?, rol = ?
                     WHERE id = ?`,
                    [userData.nombres, userData.apellidos, userData.correo, userData.rol, usuarioId]
                );
            } else {
                // Crear nuevo usuario
                const [result] = await connection.execute(
                    `INSERT INTO usuarios (cedula, nombres, apellidos, correo_institucional, rol)
                     VALUES (?, ?, ?, ?, ?)`,
                    [userData.cedula, userData.nombres, userData.apellidos, userData.correo, userData.rol]
                );
                usuarioId = result.insertId;
                console.log(`   ✅ Usuario creado con ID: ${usuarioId}`);
            }

            // Hashear contraseña
            const hashedPassword = await bcrypt.hash(userData.password, 10);

            // Verificar si existen credenciales
            const [authExists] = await connection.execute(
                'SELECT id FROM auth WHERE usuario_id = ?',
                [usuarioId]
            );

            if (authExists.length > 0) {
                // Actualizar credenciales
                await connection.execute(
                    'UPDATE auth SET username = ?, password = ? WHERE usuario_id = ?',
                    [userData.correo, hashedPassword, usuarioId]
                );
                console.log(`   🔑 Credenciales actualizadas`);
            } else {
                // Crear credenciales
                await connection.execute(
                    'INSERT INTO auth (username, password, usuario_id) VALUES (?, ?, ?)',
                    [userData.correo, hashedPassword, usuarioId]
                );
                console.log(`   🔑 Credenciales creadas`);
            }

            console.log(`   ✨ Listo!\n`);
        }

        console.log('\n📊 RESUMEN DE USUARIOS DE PRUEBA:\n');
        console.log('┌─────────────────────────┬──────────────────────┬─────────────────┐');
        console.log('│ Correo                  │ Contraseña           │ Rol             │');
        console.log('├─────────────────────────┼──────────────────────┼─────────────────┤');

        usuariosPrueba.forEach(u => {
            const correo = u.correo.padEnd(23);
            const password = u.password.padEnd(20);
            const rol = u.rol.padEnd(15);
            console.log(`│ ${correo} │ ${password} │ ${rol} │`);
        });

        console.log('└─────────────────────────┴──────────────────────┴─────────────────┘');
        console.log('\n✅ Seed completado exitosamente!');
        console.log('\n💡 Ahora puedes hacer login con cualquiera de estos usuarios.');
        console.log('   Ejemplo: POST /api/v1/auth/login');
        console.log('   Body: { "correo": "director@uide.com", "clave": "director123" }\n');

    } catch (error) {
        console.error('❌ Error durante el seed:', error);
        throw error;
    } finally {
        await connection.end();
    }
}

seedUsuarios().catch(console.error);
