import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../auth/auth.utils';

// Schema components
const userSchema = z.object({
    id: z.number(),
    nombres: z.string(),
    apellidos: z.string(),
    correoInstitucional: z.string(),
});

const responseSchema = z.object({
    id: z.number(),
    usuarioId: z.number().optional(), // In some responses we might return this
    usuario: userSchema.optional(),
});

// Helper to register simple CRUD routes for a role entity
function registerRoleCrud(
    app: FastifyInstance,
    entityName: 'tutor' | 'director' | 'coordinador' | 'docente' | 'miembroComite',
    tagName: string
) {
    const model = prisma[entityName] as any; // Dynamic access to prisma delegate

    // GET /
    app.withTypeProvider<ZodTypeProvider>().get('/', {
        schema: {
            tags: [tagName],
            security: [{ bearerAuth: [] }],
            summary: `Listar ${tagName}`,
            response: { 200: z.array(responseSchema) }
        }
    }, async () => {
        return model.findMany({
            include: {
                usuario: {
                    select: { id: true, nombres: true, apellidos: true, correoInstitucional: true }
                }
            }
        });
    });

    // GET /:id
    app.withTypeProvider<ZodTypeProvider>().get('/:id', {
        schema: {
            tags: [tagName],
            security: [{ bearerAuth: [] }],
            summary: `Obtener ${tagName} por ID`,
            params: z.object({ id: z.coerce.number() }),
            response: { 200: responseSchema, 404: z.object({ message: z.string() }) }
        }
    }, async (request, reply) => {
        const { id } = request.params;
        const item = await model.findUnique({
            where: { id },
            include: {
                usuario: {
                    select: { id: true, nombres: true, apellidos: true, correoInstitucional: true }
                }
            }
        });
        if (!item) return reply.status(404).send({ message: 'No encontrado' });
        return item;
    });

    // POST /
    app.withTypeProvider<ZodTypeProvider>().post('/', {
        schema: {
            tags: [tagName],
            security: [{ bearerAuth: [] }],
            summary: `Crear ${tagName}`,
            description: `Asigna el rol de ${tagName} a un usuario existente.`,
            body: z.object({
                usuarioId: z.number()
            }),
            response: {
                201: responseSchema,
                400: z.object({ message: z.string() }),
                404: z.object({ message: z.string() })
            }
        }
    }, async (request, reply) => {
        const { usuarioId } = request.body;

        // Verify user exists
        const user = await prisma.usuario.findUnique({ where: { id: usuarioId } });
        if (!user) return reply.status(404).send({ message: 'Usuario no encontrado' });

        // Check if already exists
        const existing = await model.findUnique({ where: { usuarioId } });
        if (existing) return reply.status(400).send({ message: 'Este usuario ya tiene este rol asignado' });

        const created = await model.create({
            data: { usuarioId },
            include: {
                usuario: {
                    select: { id: true, nombres: true, apellidos: true, correoInstitucional: true }
                }
            }
        });
        return reply.status(201).send(created);
    });

    // PUT /:id
    app.withTypeProvider<ZodTypeProvider>().put('/:id', {
        schema: {
            tags: [tagName],
            security: [{ bearerAuth: [] }],
            summary: `Actualizar ${tagName}`,
            description: 'Actualiza la asociación de usuario.',
            params: z.object({ id: z.coerce.number() }),
            body: z.object({
                usuarioId: z.number().optional()
            }),
            response: {
                200: responseSchema,
                404: z.object({ message: z.string() })
            }
        }
    }, async (request, reply) => {
        const { id } = request.params;
        const { usuarioId } = request.body;

        try {
            const updated = await model.update({
                where: { id },
                data: { usuarioId },
                include: {
                    usuario: {
                        select: { id: true, nombres: true, apellidos: true, correoInstitucional: true }
                    }
                }
            });
            return updated;
        } catch (error) {
            return reply.status(404).send({ message: 'Registro no encontrado' });
        }
    });

    // DELETE /:id
    app.withTypeProvider<ZodTypeProvider>().delete('/:id', {
        schema: {
            tags: [tagName],
            security: [{ bearerAuth: [] }],
            summary: `Eliminar ${tagName}`,
            params: z.object({ id: z.coerce.number() }),
            response: {
                200: z.object({ message: z.string() }),
                404: z.object({ message: z.string() })
            }
        }
    }, async (request, reply) => {
        const { id } = request.params;
        try {
            await model.delete({ where: { id } });
            return { message: 'Eliminado correctamente' };
        } catch (error) {
            return reply.status(404).send({ message: 'Registro no encontrado' });
        }
    });
}

// Routes
export async function academicRoutes(app: FastifyInstance) {
    app.register(async (instance) => registerRoleCrud(instance, 'tutor', 'Tutores'), { prefix: '/tutors' });
    app.register(async (instance) => registerRoleCrud(instance, 'director', 'Directores'), { prefix: '/directors' });
    app.register(async (instance) => registerRoleCrud(instance, 'coordinador', 'Coordinadores'), { prefix: '/coordinators' });
    app.register(async (instance) => registerRoleCrud(instance, 'docente', 'Docentes'), { prefix: '/teachers' });
    app.register(async (instance) => registerRoleCrud(instance, 'miembroComite', 'Comité'), { prefix: '/committee' });
}
