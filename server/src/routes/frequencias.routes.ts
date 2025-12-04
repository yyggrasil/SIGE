import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function frequenciasRoutes(app: FastifyInstance) {
  // Lançar Presença (POST)
  app.post('/frequencias', async (request, reply) => {
    const bodySchema = z.object({
      matriculaDisciplinaId: z.number(),
      dataAula: z.string(), // Recebe data em formato ISO (ex: "2023-10-27T00:00:00.000Z")
      presente: z.boolean().default(true)
    })

    const data = bodySchema.parse(request.body)

    try {
      const frequencia = await prisma.frequencia.create({
        data: {
          matriculaDisciplinaId: data.matriculaDisciplinaId,
          dataAula: new Date(data.dataAula),
          presente: data.presente
        }
      })

      return reply.status(201).send(frequencia)
    } catch (error) {
      return reply.status(400).send({ error: "Erro ao lançar frequência." })
    }
  })

  // Listar frequências de uma matrícula específica (Opcional, pois já buscamos via matrícula)
  app.get('/frequencias/matricula/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    const frequencias = await prisma.frequencia.findMany({
      where: { matriculaDisciplinaId: Number(id) },
      orderBy: { dataAula: 'desc' }
    })

    return frequencias
  })
}