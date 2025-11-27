-- CreateTable
CREATE TABLE "tb_funcionario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "administrativo" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "tb_aluno" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "dataNascimento" DATETIME NOT NULL,
    "telefone" TEXT,
    "email" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ATIVO'
);

-- CreateTable
CREATE TABLE "tb_modelo_ensino" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT
);

-- CreateTable
CREATE TABLE "tb_materia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "cargaHorariaMinima" INTEGER NOT NULL,
    "mediaAprovacao" REAL NOT NULL DEFAULT 5.0,
    "numeroProvasNecessarias" INTEGER NOT NULL DEFAULT 4,
    "modeloEnsinoId" INTEGER NOT NULL,
    "professorId" INTEGER NOT NULL,
    CONSTRAINT "tb_materia_modeloEnsinoId_fkey" FOREIGN KEY ("modeloEnsinoId") REFERENCES "tb_modelo_ensino" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tb_materia_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES "tb_funcionario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tb_matricula_global" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataInicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataConclusao" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'CURSANDO',
    "alunoId" INTEGER NOT NULL,
    "modeloEnsinoId" INTEGER NOT NULL,
    CONSTRAINT "tb_matricula_global_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "tb_aluno" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tb_matricula_global_modeloEnsinoId_fkey" FOREIGN KEY ("modeloEnsinoId") REFERENCES "tb_modelo_ensino" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tb_matricula_disciplina" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataInicioDisciplina" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataConclusaoDisciplina" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'EM_ANDAMENTO',
    "media" REAL NOT NULL DEFAULT 0.0,
    "matriculaGlobalId" INTEGER NOT NULL,
    "materiaId" INTEGER NOT NULL,
    CONSTRAINT "tb_matricula_disciplina_matriculaGlobalId_fkey" FOREIGN KEY ("matriculaGlobalId") REFERENCES "tb_matricula_global" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "tb_matricula_disciplina_materiaId_fkey" FOREIGN KEY ("materiaId") REFERENCES "tb_materia" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tb_nota" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numeroProva" INTEGER NOT NULL,
    "valorNota" REAL NOT NULL,
    "dataAplicacao" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "matriculaDisciplinaId" INTEGER NOT NULL,
    CONSTRAINT "tb_nota_matriculaDisciplinaId_fkey" FOREIGN KEY ("matriculaDisciplinaId") REFERENCES "tb_matricula_disciplina" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tb_frequencia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dataAula" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "presente" BOOLEAN NOT NULL DEFAULT true,
    "matriculaDisciplinaId" INTEGER NOT NULL,
    CONSTRAINT "tb_frequencia_matriculaDisciplinaId_fkey" FOREIGN KEY ("matriculaDisciplinaId") REFERENCES "tb_matricula_disciplina" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "tb_funcionario_email_key" ON "tb_funcionario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "tb_aluno_cpf_key" ON "tb_aluno"("cpf");
