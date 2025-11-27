import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function materiasRoutes(app: FastifyInstance) {
  app.get('/materias', async () => {
    return await prisma.materia.findMany({
      include: { 
        professor: { select: { nome: true } },
        modeloEnsino: true
      }
    })
  })

  app.post('/materias', async (request, reply) => {
    const bodySchema = z.object({
      nome: z.string(),
      cargaHorariaMinima: z.number(),
      modeloEnsinoId: z.number(),
      professorId: z.number()
    })

    const data = bodySchema.parse(request.body)

    const materia = await prisma.materia.create({ data })
    return reply.status(201).send(materia)
  })
}