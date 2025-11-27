import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function funcionariosRoutes(app: FastifyInstance) {
  app.get('/funcionarios', async () => {
    return await prisma.funcionario.findMany()
  })

  app.post('/funcionarios', async (request, reply) => {
    const bodySchema = z.object({
      nome: z.string(),
      email: z.string().email(),
      senha: z.string(),
      administrativo: z.boolean().default(false)
    })

    const data = bodySchema.parse(request.body)

    try {
      const funcionario = await prisma.funcionario.create({ data })
      return reply.status(201).send(funcionario)
    } catch (e) {
      return reply.status(400).send({ error: "Email já cadastrado" })
    }
  })

  // Rota para deletar funcionario
  app.delete('/funcionarios/:id', async (request) => {
    const { id } = request.params as { id: string }
    await prisma.funcionario.delete({ where: { id: Number(id) } })
    return { message: "Funcionário removido" }
  })
}