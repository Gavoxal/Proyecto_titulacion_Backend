import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../auth/auth.utils';

export async function advanceRoutes(app: FastifyInstance) {
    app.addHook('preHandler', authenticate);

    // POST / - Subir avance (Estudiante)
    app.withTypeProvider<ZodTypeProvider>().post(
        '/',
        {
            schema: {
                tags: ['Avances'],
                security: [{ bearerAuth: [] }],
                summary: 'Subir avance semanal',
                description: 'Registra un nuevo avance para una propuesta.',
                body: z.object({
                    propuestaId: z.number(),
                    semana: z.number(),
                    contenido: z.string(),
                    archivoUrl: z.string().optional(),
                }),
                response: {
                    201: z.object({
                        id: z.number(),
                        semana: z.number(),
                        fechaEntrega: z.string().or(z.date()),
                        propuestaId: z.number(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { propuestaId, semana, contenido, archivoUrl } = request.body;

            // Verificar existencia de propuesta
            const propuesta = await prisma.propuesta.findUnique({
                where: { id: propuestaId },
            });

            if (!propuesta) {
                return reply.status(404).send({ message: 'Propuesta no encontrada' });
            }

            const avance = await prisma.avance.create({
                data: {
                    propuestaId,
                    semana,
                    contenido,
                    archivoUrl,
                    estado: 'ENTREGADO',
                },
            });

            return reply.status(201).send(avance);
        }
    );

    // GET / - Listar avances (Filtro por propuesta)
    app.withTypeProvider<ZodTypeProvider>().get(
        '/',
        {
            schema: {
                tags: ['Avances'],
                security: [{ bearerAuth: [] }],
                summary: 'Listar avances',
                querystring: z.object({
                    propuestaId: z.coerce.number().optional(),
                }),
                response: {
                    200: z.array(
                        z.object({
                            id: z.number(),
                            semana: z.number(),
                            contenido: z.string(),
                            archivoUrl: z.string().nullable(),
                            fechaEntrega: z.string().or(z.date()),
                            estado: z.string(),
                            calificacion: z.number().nullable(), // Decimal returns as number/string depending on config but Prisma client mostly sends numbers/strings. Zod coercion might be needed if exact decimal.
                            comentarios: z.string().nullable(),
                        })
                    ),
                },
            },
        },
        async (request, reply) => {
            const { propuestaId } = request.query;
            const whereClause = propuestaId ? { propuestaId } : {};

            const avances = await prisma.avance.findMany({
                where: whereClause,
                orderBy: { semana: 'asc' },
            });

            // Cast Decimal to number for JSON response if needed, although simple JSON stringify handles it usually as string or number.
            // Zod might complain if it receives a Decimal object. 
            // Prisma returns Decimal objects. We need to transform them or handle types.
            // For simplicity in this stack, usually just returning the object works or basic transformation.
            return avances.map(a => ({
                ...a,
                calificacion: a.calificacion ? Number(a.calificacion) : null
            }));
        }
    );

    // PUT /:id - Actualizar contenido de avance (Estudiante)
    app.withTypeProvider<ZodTypeProvider>().put(
        '/:id',
        {
            schema: {
                tags: ['Avances'],
                security: [{ bearerAuth: [] }],
                summary: 'Actualizar contenido de avance',
                description: 'Permite al estudiante corregir contenido o archivo.',
                params: z.object({
                    id: z.coerce.number(),
                }),
                body: z.object({
                    contenido: z.string().optional(),
                    archivoUrl: z.string().optional(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        contenido: z.string(),
                        archivoUrl: z.string().nullable(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const { contenido, archivoUrl } = request.body;
            try {
                const updated = await prisma.avance.update({
                    where: { id },
                    data: { contenido, archivoUrl },
                });
                return updated;
            } catch (error) {
                return reply.status(404).send({ message: 'Avance no encontrado' });
            }
        }
    );

    // PATCH /:id - Calificar o comentar avance (Tutor / Docente)
    app.withTypeProvider<ZodTypeProvider>().patch(
        '/:id',
        {
            schema: {
                tags: ['Avances'],
                security: [{ bearerAuth: [] }],
                summary: 'Calificar o comentar avance',
                description: 'Permite al tutor registrar calificación y comentarios.',
                params: z.object({
                    id: z.coerce.number(),
                }),
                body: z.object({
                    calificacion: z.number().min(0).max(10).optional(),
                    comentarios: z.string().optional(),
                    tutorId: z.number().optional(), // Quien califica
                    docenteId: z.number().optional(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        calificacion: z.number().nullable(),
                        comentarios: z.string().nullable(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const { calificacion, comentarios, tutorId, docenteId } = request.body;

            try {
                const updated = await prisma.avance.update({
                    where: { id },
                    data: {
                        calificacion,
                        comentarios,
                        tutorId,
                        docenteId,
                    },
                });
                return {
                    ...updated,
                    calificacion: updated.calificacion ? Number(updated.calificacion) : null
                };
            } catch (error) {
                return reply.status(404).send({ message: 'Avance no encontrado' });
            }
        }
    );
}
