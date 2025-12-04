import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function sessionsRoutes(app: FastifyInstance) {
  // Rota de Login: Recebe email e senha, retorna se é Admin ou Professor
  app.post('/sessions', async (request: FastifyRequest, reply: FastifyReply) => {
    // 1. Validação dos dados de entrada
    const bodySchema = z.object({
      email: z.string().email(),
      senha: z.string()
    })

    // O parse verifica se o body segue o formato acima
    const { email, senha } = bodySchema.parse(request.body)

    // 2. Busca o funcionário no banco pelo email
    const funcionario = await prisma.funcionario.findUnique({
      where: { email }
    })

    // 3. Verifica se existe e se a senha confere
    if (!funcionario || funcionario.senha !== senha) {
      return reply.status(401).send({ error: "Email ou senha incorretos." })
    }

    // 4. Retorna os dados públicos do usuário
    // O campo 'administrativo' define se é Secretaria (true) ou Professor (false)
    return {
      id: funcionario.id,
      nome: funcionario.nome,
      email: funcionario.email,
      administrativo: funcionario.administrativo
    }
  })
}