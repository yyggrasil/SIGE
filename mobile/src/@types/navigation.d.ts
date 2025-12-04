export declare global {
  namespace ReactNavigation {
    interface RootParamList {
      Login: undefined;
      Home: undefined;
      
      // Telas de Cadastro
      RegisterAluno: undefined;
      RegisterProfessor: undefined;
      RegisterMateria: undefined;
      RegisterMatriculaGlobal: { alunoId: number; nomeAluno: string };
      
      // Telas de Detalhes
      StudentDetails: { id: number };
      ProfessorDetails: { id: number };
      MateriaDetails: { id: number; nome: string };
      
      // Nova rota do Professor
      ProfessorMateriaDetails: { id: number; nome: string }; 
    }
  }
}