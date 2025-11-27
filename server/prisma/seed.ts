import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  // 1. Limpar dados antigos (na ordem correta para não quebrar chaves estrangeiras)
  await prisma.nota.deleteMany()
  await prisma.frequencia.deleteMany()
  await prisma.matriculaDisciplina.deleteMany()
  await prisma.matriculaGlobal.deleteMany()
  await prisma.materia.deleteMany()
  await prisma.modeloEnsino.deleteMany()
  await prisma.aluno.deleteMany()
  await prisma.funcionario.deleteMany()
  
  console.log('🧹 Banco limpo com sucesso!')

  // 2. Criar Funcionários
  const professor = await prisma.funcionario.create({
    data: {
      nome: 'Carlos Silva',
      email: 'prof.carlos@escola.com',
      senha: '123', // Em produção use hash!
      administrativo: false,
    }
  })

  const secretaria = await prisma.funcionario.create({
    data: {
      nome: 'Ana Souza',
      email: 'sec.ana@escola.com',
      senha: 'admin',
      administrativo: true,
    }
  })

  console.log('✅ Funcionários criados')

  // 3. Criar Modelo de Ensino
  const ensinoMedio = await prisma.modeloEnsino.create({
    data: {
      nome: 'Ensino Médio EJA',
      descricao: 'Ciclo completo para jovens e adultos'
    }
  })

  console.log('✅ Modelo de Ensino criado')

  // 4. Criar Matéria (Vinculada ao Professor Carlos)
  const matematica = await prisma.materia.create({
    data: {
      nome: 'Matemática',
      cargaHorariaMinima: 100,
      mediaAprovacao: 5.0,
      numeroProvasNecessarias: 4,
      modeloEnsinoId: ensinoMedio.id,
      professorId: professor.id
    }
  })

  console.log('✅ Matéria criada')

  // 5. Criar Aluno
  const aluno = await prisma.aluno.create({
    data: {
      nome: 'João Estudante',
      cpf: '123.456.789-00',
      email: 'joao@aluno.com',
      dataNascimento: new Date('1995-05-20'),
      status: 'ATIVO'
    }
  })

  console.log('✅ Aluno criado')

  // 6. Matricular Aluno no Ensino Médio
  const matriculaGlobal = await prisma.matriculaGlobal.create({
    data: {
      alunoId: aluno.id,
      modeloEnsinoId: ensinoMedio.id,
      status: 'CURSANDO',
      dataInicio: new Date()
    }
  })

  // 7. Abrir disciplina de Matemática para o Aluno
  await prisma.matriculaDisciplina.create({
    data: {
      matriculaGlobalId: matriculaGlobal.id,
      materiaId: matematica.id,
      status: 'EM_ANDAMENTO',
      dataInicioDisciplina: new Date()
    }
  })

  console.log('✅ Matrículas realizadas com sucesso!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })