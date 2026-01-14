import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../auth/auth.utils';

export async function proposalRoutes(app: FastifyInstance) {
    app.addHook('preHandler', authenticate);

    // POST / - Crear propuesta
    app.withTypeProvider<ZodTypeProvider>().post(
        '/',
        {
            schema: {
                tags: ['Propuestas'],
                security: [{ bearerAuth: [] }],
                summary: 'Crear propuesta de tesis',
                description: 'Permite crear una propuesta. Valida que el estudiante no tenga más de 3 propuestas.',
                body: z.object({
                    titulo: z.string(),
                    objetivos: z.string(),
                    problematica: z.string().optional(),
                    areaInvestigacion: z.enum(['INTELIGENCIA_ARTIFICIAL', 'CIBERSEGURIDAD', 'DESARROLLO_SOFTWARE', 'CONTROL_CALIDAD']),
                    alcance: z.string().optional(),
                    archivoUrl: z.string().optional(),
                    estudianteId: z.number(),
                }),
                response: {
                    201: z.object({
                        id: z.number(),
                        titulo: z.string(),
                        estado: z.string(),
                        estudianteId: z.number(),
                    }),
                    400: z.object({ message: z.string() }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { titulo, objetivos, problematica, areaInvestigacion, alcance, archivoUrl, estudianteId } = request.body;

            // 1. Verificar que el estudiante exista
            const estudiante = await prisma.estudiante.findUnique({
                where: { id: estudianteId },
            });

            if (!estudiante) {
                return reply.status(404).send({ message: 'Estudiante no encontrado' });
            }

            // 2. Validar regla de negocio: Máximo 3 propuestas
            const count = await prisma.propuesta.count({
                where: { estudianteId },
            });

            if (count >= 3) {
                return reply.status(400).send({ message: 'El estudiante ya ha alcanzado el límite de 3 propuestas.' });
            }

            // 3. Crear propuesta
            const propuesta = await prisma.propuesta.create({
                data: {
                    titulo,
                    objetivos,
                    problematica,
                    areaInvestigacion,
                    alcance,
                    archivoUrl,
                    estudianteId,
                    estado: 'PENDIENTE',
                },
            });

            return reply.status(201).send(propuesta);
        }
    );

    // GET / - Listar propuestas (Filtros: estudiante, area, estado)
    app.withTypeProvider<ZodTypeProvider>().get(
        '/',
        {
            schema: {
                tags: ['Propuestas'],
                security: [{ bearerAuth: [] }],
                summary: 'Listar propuestas',
                querystring: z.object({
                    estudianteId: z.coerce.number().optional(),
                    areaInvestigacion: z.enum(['INTELIGENCIA_ARTIFICIAL', 'CIBERSEGURIDAD', 'DESARROLLO_SOFTWARE', 'CONTROL_CALIDAD']).optional(),
                    estado: z.enum(['PENDIENTE', 'APROBADA', 'APROBADA_CON_COMENTARIOS', 'RECHAZADA']).optional(),
                }),
                response: {
                    200: z.array(
                        z.object({
                            id: z.number(),
                            titulo: z.string(),
                            areaInvestigacion: z.string(),
                            estado: z.string(),
                            estudianteId: z.number(),
                            fechaPublicacion: z.string().or(z.date()),
                        })
                    ),
                },
            },
        },
        async (request, reply) => {
            const { estudianteId, areaInvestigacion, estado } = request.query;

            const whereClause: any = {};
            if (estudianteId) whereClause.estudianteId = estudianteId;
            if (areaInvestigacion) whereClause.areaInvestigacion = areaInvestigacion;
            if (estado) whereClause.estado = estado;

            const propuestas = await prisma.propuesta.findMany({
                where: whereClause,
                orderBy: { fechaPublicacion: 'desc' },
            });

            return propuestas;
        }
    );

    // GET /:id - Obtener detalle de propuesta
    app.withTypeProvider<ZodTypeProvider>().get(
        '/:id',
        {
            schema: {
                tags: ['Propuestas'],
                security: [{ bearerAuth: [] }],
                summary: 'Obtener detalle de propuesta',
                params: z.object({
                    id: z.coerce.number(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        titulo: z.string(),
                        objetivos: z.string(),
                        problematica: z.string().nullable(),
                        areaInvestigacion: z.string(),
                        alcance: z.string().nullable(),
                        archivoUrl: z.string().nullable(),
                        estado: z.string(),
                        estudianteId: z.number(),
                        estudiante: z.object({
                            id: z.number(),
                            usuario: z.object({
                                nombres: z.string(),
                                apellidos: z.string(),
                            }).optional(),
                        }).optional(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const propuesta = await prisma.propuesta.findUnique({
                where: { id },
                include: {
                    estudiante: {
                        include: {
                            usuario: {
                                select: { nombres: true, apellidos: true } // Selecting basic info
                            }
                        }
                    }
                }
            });

            if (!propuesta) {
                return reply.status(404).send({ message: 'Propuesta no encontrada' });
            }

            return propuesta;
        }
    );

    // PUT /:id - Actualizar propuesta
    app.withTypeProvider<ZodTypeProvider>().put(
        '/:id',
        {
            schema: {
                tags: ['Propuestas'],
                security: [{ bearerAuth: [] }],
                summary: 'Actualizar propuesta',
                params: z.object({
                    id: z.coerce.number(),
                }),
                body: z.object({
                    titulo: z.string().optional(),
                    objetivos: z.string().optional(),
                    problematica: z.string().optional(),
                    alcance: z.string().optional(),
                    archivoUrl: z.string().optional(),
                    areaInvestigacion: z.enum(['INTELIGENCIA_ARTIFICIAL', 'CIBERSEGURIDAD', 'DESARROLLO_SOFTWARE', 'CONTROL_CALIDAD']).optional(),
                    estado: z.enum(['PENDIENTE', 'APROBADA', 'APROBADA_CON_COMENTARIOS', 'RECHAZADA']).optional(),
                }),
                response: {
                    200: z.object({
                        id: z.number(),
                        titulo: z.string(),
                        estado: z.string(),
                    }),
                    404: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            const data = request.body;
            try {
                const updated = await prisma.propuesta.update({
                    where: { id },
                    data,
                });
                return {
                    id: updated.id,
                    titulo: updated.titulo,
                    estado: updated.estado,
                };
            } catch (error) {
                return reply.status(404).send({ message: 'Propuesta no encontrada' });
            }
        }
    );
}
