import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../auth/auth.utils';

export async function studentRoutes(app: FastifyInstance) {
    app.addHook('preHandler', authenticate);

    // GET / - Listar estudiantes
    app.withTypeProvider<ZodTypeProvider>().get(
        '/',
        {
            schema: {
                tags: ['Estudiantes'],
                security: [{ bearerAuth: [] }],
                summary: 'Listar estudiantes',
                response: {
                    200: z.array(
                        z.object({
                            id: z.number(),
                            semestre: z.string().nullable(),
                            usuario: z.object({
                                id: z.number(),
                                nombres: z.string(),
                                apellidos: z.string(),
                                correoInstitucional: z.string(),
                            }),
                        })
                    ),
                },
            },
        },
        async (request, reply) => {
            const estudiantes = await prisma.estudiante.findMany({
                include: {
                    usuario: {
                        select: {
                            id: true,
                            nombres: true,
                            apellidos: true,
                            correoInstitucional: true,
                        },
                    },
                },
            });
            return estudiantes;
        }
    );

    // GET /:id - Detalle estudiante
    app.withTypeProvider<ZodTypeProvider>().get(
        '/:id',
        {
            schema: {
                tags: ['Estudiantes'],
                security: [{ bearerAuth: [] }],
                summary: 'Obtener estudiante por ID',
                params: z.object({
                    id: z.coerce.number(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        semestre: z.string().nullable(),
                        usuario: z.object({
                            id: z.number(),
                            nombres: z.string(),
                            apellidos: z.string(),
                            correoInstitucional: z.string(),
                        }),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const estudiante = await prisma.estudiante.findUnique({
                where: { id },
                include: {
                    usuario: {
                        select: {
                            id: true,
                            nombres: true,
                            apellidos: true,
                            correoInstitucional: true,
                        },
                    },
                },
            });

            if (!estudiante) {
                return reply.status(404).send({ message: 'Estudiante no encontrado' });
            }
            return estudiante;
        }
    );

    // PUT /:id - Actualizar estudiante (semestre)
    app.withTypeProvider<ZodTypeProvider>().put(
        '/:id',
        {
            schema: {
                tags: ['Estudiantes'],
                security: [{ bearerAuth: [] }],
                summary: 'Actualizar estudiante',
                params: z.object({
                    id: z.coerce.number(),
                }),
                body: z.object({
                    semestre: z.string().optional(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        semestre: z.string().nullable(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const { semestre } = request.body;
            try {
                const updated = await prisma.estudiante.update({
                    where: { id },
                    data: { semestre },
                });
                return updated;
            } catch (error) {
                return reply.status(404).send({ message: 'Estudiante no encontrado' });
            }
        }
    );
}
