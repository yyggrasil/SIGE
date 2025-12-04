import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../lib/prisma'

export async function matriculaDisciplinaRoutes(app: FastifyInstance) {
  // --- ROTAS DE CRIAÇÃO ---

  // Iniciar uma matéria (Matricular aluno na disciplina)
  app.post('/matriculas-disciplina', async (request, reply) => {
    const bodySchema = z.object({
      matriculaGlobalId: z.number(), // ID do vínculo do aluno com o curso
      materiaId: z.number()
    })

    const data = bodySchema.parse(request.body)

    // Verifica se já não está cursando essa matéria
    const existe = await prisma.matriculaDisciplina.findFirst({
      where: {
        matriculaGlobalId: data.matriculaGlobalId,
        materiaId: data.materiaId,
        status: { in: ['EM_ANDAMENTO', 'APROVADO'] }
      }
    })

    if (existe) {
      return reply.status(400).send({ error: "Aluno já está cursando ou concluiu esta matéria" })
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

  // --- ROTAS DE BUSCA E DETALHES ---

  // Detalhes de uma matrícula específica
  app.get('/matriculas-disciplina/:id', async (request) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)
    
    return await prisma.matriculaDisciplina.findUniqueOrThrow({
      where: { id: Number(id) },
      include: {
        materia: true,
        notas: true,
        frequencias: true
      }
    })
  })

  // Listar todos os alunos matriculados em uma Matéria específica
  // ATUALIZADO: Agora inclui 'frequencias' além de 'notas'
  app.get('/matriculas-disciplina/materia/:materiaId', async (request) => {
    const paramsSchema = z.object({ materiaId: z.string() })
    const { materiaId } = paramsSchema.parse(request.params)

    const matriculas = await prisma.matriculaDisciplina.findMany({
      where: { materiaId: Number(materiaId) },
      include: {
        matriculaGlobal: {
          include: { aluno: true }
        },
        notas: true,
        frequencias: true // <--- ADICIONADO PARA CALCULAR CARGA HORÁRIA
      }
    })

    return matriculas.map(m => ({
      id: m.id,
      status: m.status,
      media: m.media,
      aluno: m.matriculaGlobal.aluno,
      matriculaGlobalId: m.matriculaGlobalId,
      notas: m.notas,
      frequencias: m.frequencias // <--- RETORNA AO FRONTEND
    }))
  })

  // --- ROTA AUXILIAR: LISTAR ALUNOS DISPONÍVEIS ---
  app.get('/matriculas-disciplina/disponiveis/:materiaId', async (request) => {
    const paramsSchema = z.object({ materiaId: z.string() })
    const { materiaId } = paramsSchema.parse(request.params)

    const materia = await prisma.materia.findUniqueOrThrow({
      where: { id: Number(materiaId) }
    })

    const alunosDoCurso = await prisma.matriculaGlobal.findMany({
      where: {
        modeloEnsinoId: materia.modeloEnsinoId,
        status: 'CURSANDO'
      },
      include: {
        aluno: true,
        matriculasDisciplina: {
          where: { materiaId: Number(materiaId) }
        }
      }
    })

    const disponiveis = alunosDoCurso.filter(m => {
      const matriculaNaMateria = m.matriculasDisciplina[0];
      if (!matriculaNaMateria) return true;
      if (['APROVADO', 'EM_ANDAMENTO'].includes(matriculaNaMateria.status)) {
        return false;
      }
      return true;
    })

    return disponiveis.map(m => ({
      matriculaGlobalId: m.id,
      alunoId: m.aluno.id,
      nome: m.aluno.nome,
      cpf: m.aluno.cpf
    }))
  })

  // --- ROTAS DE REMOÇÃO ---

  app.delete('/matriculas-disciplina/:id', async (request, reply) => {
    const paramsSchema = z.object({ id: z.string() })
    const { id } = paramsSchema.parse(request.params)

    try {
      await prisma.matriculaDisciplina.delete({
        where: { id: Number(id) }
      })
      return reply.status(204).send()
    } catch (error) {
      return reply.status(400).send({ error: "Erro ao remover matrícula." })
    }
  })
}