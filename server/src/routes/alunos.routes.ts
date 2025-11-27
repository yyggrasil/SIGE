import { FastifyInstance } from 'fastify'
import { z } from 'zod' // Se quiser validar dados, mas usaremos basicão por enquanto
import { prisma } from '../lib/prisma'

export async function alunosRoutes(app: FastifyInstance) {
  // Listar todos
  app.get('/alunos', async () => {
    return await prisma.aluno.findMany({
      orderBy: { nome: 'asc' }
    })
  })

  // Buscar um por ID
  app.get('/alunos/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)
    
    return await prisma.aluno.findUniqueOrThrow({
      where: { id: Number(id) },
      include: { matriculasGlobais: true }
    })
  })

  // Criar
  app.post('/alunos', async (request, reply) => {
    const bodySchema = z.object({
      nome: z.string(),
      cpf: z.string(),
      email: z.string().email().optional(),
      dataNascimento: z.string(), // Recebe como string ISO e converte
      telefone: z.string().optional()
    })

    const data = bodySchema.parse(request.body)

    try {
      const aluno = await prisma.aluno.create({
        data: {
          ...data,
          dataNascimento: new Date(data.dataNascimento)
        }
      })
      return reply.status(201).send(aluno)
    } catch (error) {
      return reply.status(400).send({ error: "Erro ao criar aluno. Verifique CPF." })
    }
  })

  // Atualizar
  app.put('/alunos/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const bodySchema = z.object({
      nome: z.string().optional(),
      email: z.string().optional(),
      telefone: z.string().optional(),
      status: z.string().optional()
    })

    const { id } = paramsSchema.parse(request.params)
    const data = bodySchema.parse(request.body)

    return await prisma.aluno.update({
      where: { id: Number(id) },
      data
    })
  })

  // Deletar
  app.delete('/alunos/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    await prisma.aluno.delete({ where: { id: Number(id) } })
    return { message: 'Aluno deletado com sucesso' }
  })
}   