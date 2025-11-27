import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function matriculaDisciplinaRoutes(app: FastifyInstance) {
  // Iniciar uma matéria específica
  app.post('/matriculas-disciplina', async (request, reply) => {
    const bodySchema = z.object({
      matriculaGlobalId: z.number(), // ID do vínculo com o ensino médio
      materiaId: z.number()
    })

    const data = bodySchema.parse(request.body)

    // Verifica se já não está cursando essa matéria
    const existe = await prisma.matriculaDisciplina.findFirst({
      where: {
        matriculaGlobalId: data.matriculaGlobalId,
        materiaId: data.materiaId,
        status: 'EM_ANDAMENTO'
      }
    })

    if (existe) {
      return reply.status(400).send({ error: "Aluno já está cursando esta matéria" })
    }

    const matricula = await prisma.matriculaDisciplina.create({
      data: {
        ...data,
        status: 'EM_ANDAMENTO',
        dataInicioDisciplina: new Date()
      }
    })
    return reply.status(201).send(matricula)
  })

  // Detalhes da disciplina (com notas e faltas)
  app.get('/matriculas-disciplina/:id', async (request) => {
    const { id } = request.params as { id: string }
    return await prisma.matriculaDisciplina.findUnique({
      where: { id: Number(id) },
      include: {
        materia: true,
        notas: true,
        frequencias: true
      }
    })
  })
}