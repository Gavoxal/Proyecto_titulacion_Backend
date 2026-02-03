import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

// ==========================================
// 1. CONFIGURACIÓN DE CONEXIÓN SEGURA
// ==========================================
// Nota didáctica:
// Conectamos como 'mcp_agent', un usuario que creamos especificamente 
// con permisos LIMITADOS (SOLO LECTURA) en la base de datos.
// Esto es fundamental para la seguridad: si la IA se vuelve loca, 
// no puede borrar tablas ni ver datos que no le permitamos.
const DB_CONFIG = {
    host: 'localhost',
    user: 'mcp_agent',             // Usuario restringido
    password: 'Agent_Secret_Pass_123!',
    database: 'proyectouide',
    ssl: {
        rejectUnauthorized: false
    }
};

// ==========================================
// 2. INICIALIZACIÓN DEL SERVIDOR MCP
// ==========================================
const server = new Server({
    name: "API Titulacion MCP",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {} // Indicamos que este servidor provee "Herramientas" (Tools)
    }
});

// ==========================================
// 3. DEFINICIÓN DE HERRAMIENTAS (CATÁLOGO)
// ==========================================
// Aquí le decimos a Claude: "Mira, estas son las funciones que puedes usar".
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "ver_usuarios",
                description: "Consulta la lista de usuarios. Esta herramienta está protegida por RLS (Seguridad a Nivel de Fila).",
                inputSchema: {
                    type: "object",
                    properties: {
                        rol_simulado: {
                            type: "string",
                            enum: ["DIRECTOR", "ESTUDIANTE", "TUTOR"],
                            description: "El rol con el que la IA intentará ver los datos. Si no es DIRECTOR, la base de datos ocultará los registros automáticamente."
                        }
                    },
                    required: ["rol_simulado"]
                }
            },
            {
                name: "consultar_datos_estudiante",
                description: "Obtiene toda la información personalizada de un estudiante: perfil, propuestas, actividades, tareas pendientes y avances. Protegido por RLS.",
                inputSchema: {
                    type: "object",
                    properties: {
                        cedula: {
                            type: "string",
                            description: "Número de cédula del estudiante (ej: 5544332211)"
                        }
                    },
                    required: ["cedula"]
                }
            },
            {
                name: "ver_propuestas_estudiante",
                description: "Muestra solo las propuestas de titulación de un estudiante específico.",
                inputSchema: {
                    type: "object",
                    properties: {
                        cedula: {
                            type: "string",
                            description: "Número de cédula del estudiante"
                        }
                    },
                    required: ["cedula"]
                }
            },
            {
                name: "ver_tareas_pendientes",
                description: "Muestra las tareas/actividades que el estudiante tiene pendientes de entregar.",
                inputSchema: {
                    type: "object",
                    properties: {
                        cedula: {
                            type: "string",
                            description: "Número de cédula del estudiante"
                        }
                    },
                    required: ["cedula"]
                }
            }
        ]
    };
});

// ==========================================
// 4. EJECUCIÓN DE HERRAMIENTAS (LÓGICA)
// ==========================================
// Aquí ocurre la magia cuando Claude decide usar una herramienta.
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const connection = await mysql.createConnection(DB_CONFIG);
    console.error(`[MCP] Conectado a BD. Herramienta: ${request.params.name}`);

    try {
        // ==========================================
        // Herramienta 1: ver_usuarios (original)
        // ==========================================
        if (request.params.name === "ver_usuarios") {
            const inputSchema = z.object({
                rol_simulado: z.enum(["DIRECTOR", "ESTUDIANTE", "TUTOR"])
            });
            const { rol_simulado } = inputSchema.parse(request.params.arguments);

            await connection.execute("SET @app_current_role = ?", [rol_simulado]);
            const [rows] = await connection.execute("SELECT * FROM v_usuarios_rls");

            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(rows, null, 2)
                }]
            };
        }

        // ==========================================
        // Herramienta 2: consultar_datos_estudiante
        // ==========================================
        if (request.params.name === "consultar_datos_estudiante") {
            const inputSchema = z.object({
                cedula: z.string()
            });
            const { cedula } = inputSchema.parse(request.params.arguments);

            // Establecer contexto con la cédula del estudiante
            await connection.execute("SET @student_cedula = ?", [cedula]);

            // Consultar todas las vistas
            const [perfil] = await connection.execute("SELECT * FROM v_perfil_estudiante");
            const [propuestas] = await connection.execute("SELECT * FROM v_propuestas_estudiante");
            const [actividades] = await connection.execute("SELECT * FROM v_actividades_estudiante");
            const [tareasPendientes] = await connection.execute("SELECT * FROM v_tareas_pendientes_estudiante");
            const [avances] = await connection.execute("SELECT * FROM v_avances_estudiante");

            const resultado = {
                perfil: perfil[0] || null,
                propuestas: propuestas,
                actividades: actividades,
                tareas_pendientes: tareasPendientes,
                avances: avances
            };

            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(resultado, null, 2)
                }]
            };
        }

        // ==========================================
        // Herramienta 3: ver_propuestas_estudiante
        // ==========================================
        if (request.params.name === "ver_propuestas_estudiante") {
            const inputSchema = z.object({
                cedula: z.string()
            });
            const { cedula } = inputSchema.parse(request.params.arguments);

            await connection.execute("SET @student_cedula = ?", [cedula]);
            const [propuestas] = await connection.execute("SELECT * FROM v_propuestas_estudiante");

            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(propuestas, null, 2)
                }]
            };
        }

        // ==========================================
        // Herramienta 4: ver_tareas_pendientes
        // ==========================================
        if (request.params.name === "ver_tareas_pendientes") {
            const inputSchema = z.object({
                cedula: z.string()
            });
            const { cedula } = inputSchema.parse(request.params.arguments);

            await connection.execute("SET @student_cedula = ?", [cedula]);
            const [tareas] = await connection.execute("SELECT * FROM v_tareas_pendientes_estudiante");

            return {
                content: [{
                    type: "text",
                    text: JSON.stringify(tareas, null, 2)
                }]
            };
        }

        // Herramienta no encontrada
        throw new Error(`Herramienta '${request.params.name}' no encontrada`);

    } catch (error) {
        return {
            content: [{
                type: "text",
                text: `Error ejecutando la herramienta: ${error.message}`,
                isError: true
            }]
        };
    } finally {
        await connection.end();
    }
});

// ==========================================
// 6. ARRANQUE DEL SERVIDOR
// ==========================================
async function main() {
    // Usamos STDIO (Standard Input/Output) para hablar con Claude Desktop.
    // Claude "escucha" lo que imprimimos en consola y nos "escribe" comandos.
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error(" MCP Server Titulacion corriendo..."); // Usamos console.error para logs, console.log se usa para el protocolo MCP.
}

main().catch((error) => {
    console.error("Fatal error in main:", error);
    process.exit(1);
});
