import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../auth/auth.utils';

export async function prerequisiteRoutes(app: FastifyInstance) {
    app.addHook('preHandler', authenticate);

    // POST / - Create Prerequisite for a student
    app.withTypeProvider<ZodTypeProvider>().post(
        '/',
        {
            schema: {
                tags: ['Prerequisites'],
                security: [{ bearerAuth: [] }],
                summary: 'Crear prerrequisito',
                body: z.object({
                    nombre: z.string(),
                    descripcion: z.string().optional(),
                    estudianteId: z.number(),
                }),
                response: {
                    201: z.object({
                        id: z.number(),
                        nombre: z.string(),
                        estudianteId: z.number(),
                    }),
                },
            },
        },
        async (request, reply) => {
            const { nombre, descripcion, estudianteId } = request.body;

            // Verify student exists (via relation, logic could be here or FK will fail)
            // Just creating it directly
            const prereq = await prisma.prerequisito.create({
                data: {
                    nombre,
                    descripcion,
                    estudianteId,
                    cumplido: false,
                },
            });

            return reply.status(201).send(prereq);
        }
    );

    // GET / - List prerequisites (filter by student)
    app.withTypeProvider<ZodTypeProvider>().get(
        '/',
        {
            schema: {
                tags: ['Prerequisites'],
                security: [{ bearerAuth: [] }],
                summary: 'Listar prerrequisitos',
                querystring: z.object({
                    estudianteId: z.coerce.number().optional(),
                }),
                response: {
                    200: z.array(
                        z.object({
                            id: z.number(),
                            nombre: z.string(),
                            descripcion: z.string().nullable(),
                            cumplido: z.boolean(),
                            archivoUrl: z.string().nullable(),
                            estudianteId: z.number(),
                        })
                    ),
                },
            },
        },
        async (request, reply) => {
            const { estudianteId } = request.query;
            const whereClause = estudianteId ? { estudianteId } : {};

            const prereqs = await prisma.prerequisito.findMany({
                where: whereClause,
            });

            return prereqs;
        }
    );

    // PUT /:id - Update prerequisite (status or file)
    app.withTypeProvider<ZodTypeProvider>().put(
        '/:id',
        {
            schema: {
                tags: ['Prerequisites'],
                security: [{ bearerAuth: [] }],
                summary: 'Actualizar prerrequisito',
                description: 'Permite actualizar el estado de cumplimiento o la evidencia (URL)',
                params: z.object({
                    id: z.coerce.number(),
                }),
                body: z.object({
                    cumplido: z.boolean().optional(),
                    archivoUrl: z.string().optional(),
                    descripcion: z.string().optional(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        cumplido: z.boolean(),
                        archivoUrl: z.string().nullable(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const { cumplido, archivoUrl, descripcion } = request.body;

            try {
                const updated = await prisma.prerequisito.update({
                    where: { id },
                    data: {
                        cumplido,
                        archivoUrl,
                        descripcion,
                    },
                });
                return updated;
            } catch (error) {
                return reply.status(404).send({ message: 'Prerrequisito no encontrado' });
            }
        }
    );
    // DELETE /:id - Delete prerequisite
    app.withTypeProvider<ZodTypeProvider>().delete(
        '/:id',
        {
            schema: {
                tags: ['Prerequisites'],
                security: [{ bearerAuth: [] }],
                summary: 'Eliminar prerrequisito',
                params: z.object({
                    id: z.coerce.number(),
                }),
                response: {
                    200: z.object({ message: z.string() }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            try {
                await prisma.prerequisito.delete({
                    where: { id },
                });
                return { message: 'Prerrequisito eliminado' };
            } catch (error) {
                return reply.status(404).send({ message: 'Prerrequisito no encontrado' });
            }
        }
    );
}
