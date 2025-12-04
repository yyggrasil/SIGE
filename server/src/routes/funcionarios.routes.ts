import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function funcionariosRoutes(app: FastifyInstance) {
  // Listar todos os funcionários
  app.get('/funcionarios', async () => {
    return await prisma.funcionario.findMany()
  })

  // Buscar UM funcionário pelo ID (NOVO)
  app.get('/funcionarios/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    return await prisma.funcionario.findUniqueOrThrow({
      where: { id: Number(id) }
    })
  })

  // Criar novo funcionário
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

  // Atualizar funcionário (NOVO)
  app.put('/funcionarios/:id', async (request, reply) => {
    const paramsSchema = z.object({ id: z.string() })
    // Todos os campos são opcionais na edição
    const bodySchema = z.object({
      nome: z.string().optional(),
      email: z.string().email().optional(),
      administrativo: z.boolean().optional(),
      senha: z.string().optional() // Permite resetar senha se enviado
    })

    const { id } = paramsSchema.parse(request.params)
    const data = bodySchema.parse(request.body)

    try {
      const funcionario = await prisma.funcionario.update({
        where: { id: Number(id) },
        data
      })
      return funcionario
    } catch (error) {
      return reply.status(400).send({ error: "Erro ao atualizar funcionário." })
    }
  })

  // Deletar funcionário
  app.delete('/funcionarios/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    // TODO: Futuramente verificar se o professor tem matérias vinculadas antes de deletar
    await prisma.funcionario.delete({ where: { id: Number(id) } })
    return { message: "Funcionário removido" }
  })
}