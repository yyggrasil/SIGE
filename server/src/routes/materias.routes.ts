import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function materiasRoutes(app: FastifyInstance) {
  // Listar todas as matérias
  app.get('/materias', async () => {
    return await prisma.materia.findMany({
      include: { 
        professor: { select: { nome: true } },
        modeloEnsino: true
      }
    })
  })

  // --- NOVA ROTA: Buscar detalhes de UMA matéria específica ---
  app.get('/materias/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    return await prisma.materia.findUniqueOrThrow({
      where: { id: Number(id) },
      include: {
        professor: { select: { nome: true } },
        modeloEnsino: true
      }
    })
  })

  // Criar nova matéria
  app.post('/materias', async (request, reply) => {
    const bodySchema = z.object({
      nome: z.string(),
      cargaHorariaMinima: z.number(),
      modeloEnsinoId: z.number(),
      professorId: z.number(),
      // Campos opcionais com valor default
      mediaAprovacao: z.number().default(6.0),
      numeroProvasNecessarias: z.number().default(4)
    })

    const data = bodySchema.parse(request.body)

    const materia = await prisma.materia.create({ data })
    return reply.status(201).send(materia)
  })
}