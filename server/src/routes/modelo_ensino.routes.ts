import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function modeloEnsinoRoutes(app: FastifyInstance) {
  // Listar todos os modelos de ensino (Ex: Ensino Médio, Fundamental)
  app.get('/modelos-ensino', async () => {
    return await prisma.modeloEnsino.findMany()
  })

  // Criar um novo modelo (opcional, caso queira cadastrar via API)
  app.post('/modelos-ensino', async (request, reply) => {
    const bodySchema = z.object({
      nome: z.string(),
      descricao: z.string().optional(),
      id: z.number().optional() // Opcional: permite forçar um ID (ex: 1 ou 2) se necessário na migração
    })

    const data = bodySchema.parse(request.body)

    const modelo = await prisma.modeloEnsino.create({
      data
    })

    return reply.status(201).send(modelo)
  })
}