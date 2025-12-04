import Fastify from 'fastify';
import cors from '@fastify/cors';

// AQUI ESTÁ O SEGREDO: O caminho deve bater com o nome do arquivo
import { alunosRoutes } from './routes/alunos.routes'; 
import { funcionariosRoutes } from './routes/funcionarios.routes';
import { materiasRoutes } from './routes/materias.routes';
import { matriculaGlobalRoutes } from './routes/matriculas_globais.routes';
import { matriculaDisciplinaRoutes } from './routes/matriculas_disciplina.routes';
import { notasRoutes } from './routes/notas.routes';
import { sessionsRoutes } from './routes/sessions.routes';
import { modeloEnsinoRoutes } from './routes/modelo_ensino.routes';
import { frequenciasRoutes } from './routes/frequencias.routes';
const app = Fastify();

app.register(cors);

app.register(alunosRoutes);
app.register(funcionariosRoutes);
app.register(materiasRoutes);
app.register(matriculaGlobalRoutes);
app.register(matriculaDisciplinaRoutes);
app.register(frequenciasRoutes);
app.register(notasRoutes);
app.register(sessionsRoutes);
app.register(modeloEnsinoRoutes);

app.get('/', async () => {
  return { message: 'API EJA rodando corretamente!' }
});

app.listen({ port: 3333, host: '0.0.0.0' }).then(() => {
  console.log('🚀 Servidor HTTP rodando em http://localhost:3333');
});