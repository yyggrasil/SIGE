import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function matriculaGlobalRoutes(app: FastifyInstance) {
  // Matricular aluno em um modelo de ensino (Ex: Entrou no Ensino Médio)
  app.post('/matriculas-globais', async (request, reply) => {
    const bodySchema = z.object({
      alunoId: z.number(),
      modeloEnsinoId: z.number()
    })

    const { alunoId, modeloEnsinoId } = bodySchema.parse(request.body)

    const matricula = await prisma.matriculaGlobal.create({
      data: {
        alunoId,
        modeloEnsinoId,
        status: 'CURSANDO',
        dataInicio: new Date()
      }
    })
    return reply.status(201).send(matricula)
  })

  // Listar matriculas de um aluno específico
  app.get('/alunos/:id/matriculas-globais', async (request) => {
    const { id } = request.params as { id: string }
    return await prisma.matriculaGlobal.findMany({
      where: { alunoId: Number(id) },
      include: { modeloEnsino: true }
    })
  })
}