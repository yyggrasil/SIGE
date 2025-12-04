import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function notasRoutes(app: FastifyInstance) {
  // Criar uma nova nota (Lançamento)
  app.post('/notas', async (request, reply) => {
    const bodySchema = z.object({
      matriculaDisciplinaId: z.number(),
      numeroProva: z.number(),
      valorNota: z.number().min(0).max(10)
    })

    const data = bodySchema.parse(request.body)

    // Verifica se já existe nota para essa prova (opcional, mas bom para evitar duplicatas)
    const existe = await prisma.nota.findFirst({
      where: {
        matriculaDisciplinaId: data.matriculaDisciplinaId,
        numeroProva: data.numeroProva
      }
    })

    if (existe) {
      return reply.status(400).send({ error: `A Prova ${data.numeroProva} já possui nota lançada.` })
    }

    const nota = await prisma.nota.create({
      data: {
        ...data,
        dataAplicacao: new Date()
      }
    })

    return reply.status(201).send(nota)
  })

  // Atualizar uma nota existente (Correção)
  app.put('/notas/:id', async (request, reply) => {
    const paramsSchema = z.object({ id: z.string() })
    const bodySchema = z.object({
      valorNota: z.number().min(0).max(10)
    })

    const { id } = paramsSchema.parse(request.params)
    const { valorNota } = bodySchema.parse(request.body)

    try {
      const notaAtualizada = await prisma.nota.update({
        where: { id: Number(id) },
        data: { valorNota }
      })
      return notaAtualizada
    } catch (error) {
      return reply.status(400).send({ error: "Erro ao atualizar a nota." })
    }
  })

  // Remover uma nota (Exclusão)
  app.delete('/notas/:id', async (request, reply) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    try {
      await prisma.nota.delete({
        where: { id: Number(id) }
      })
      return reply.status(204).send()
    } catch (error) {
      return reply.status(400).send({ error: "Erro ao excluir a nota." })
    }
  })
}