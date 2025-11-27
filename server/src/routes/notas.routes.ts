import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function notasRoutes(app: FastifyInstance) {
  app.post('/notas', async (request, reply) => {
    const bodySchema = z.object({
      matriculaDisciplinaId: z.number(),
      numeroProva: z.number(),
      valorNota: z.number().min(0).max(10)
    })

    const data = bodySchema.parse(request.body)

    const nota = await prisma.nota.create({
      data: {
        ...data,
        dataAplicacao: new Date()
      }
    })

    // TODO: Recalcular média do aluno aqui futuramente

    return reply.status(201).send(nota)
  })
}