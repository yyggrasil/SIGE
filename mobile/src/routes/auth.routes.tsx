import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Login } from '../screens/Login';
import { Home } from '../screens/Home';

// Telas de Cadastro
import { RegisterAluno } from '../screens/Register/RegisterAluno';
import { RegisterProfessor } from '../screens/Register/RegisterProfessor';
import { RegisterMateria } from '../screens/Register/RegisterMateria';
import { RegisterMatriculaGlobal } from '../screens/Register/RegisterMatriculaGlobal';

// Telas de Detalhes
import { StudentDetails } from '../screens/Details/StudentDetails';
import { ProfessorDetails } from '../screens/Details/ProfessorDetails';
import { MateriaDetails } from '../screens/Details/MateriaDetails';
import { ProfessorMateriaDetails } from '../screens/Details/ProfessorMateriaDetails'; // <--- Nova Importação

const Stack = createNativeStackNavigator();

export function AuthRoutes() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Home" component={Home} /> 
      
      <Stack.Screen name="RegisterAluno" component={RegisterAluno} />
      <Stack.Screen name="RegisterProfessor" component={RegisterProfessor} />
      <Stack.Screen name="RegisterMateria" component={RegisterMateria} />
      <Stack.Screen name="RegisterMatriculaGlobal" component={RegisterMatriculaGlobal} />

      <Stack.Screen name="StudentDetails" component={StudentDetails} />
      <Stack.Screen name="ProfessorDetails" component={ProfessorDetails} /> 
      <Stack.Screen name="MateriaDetails" component={MateriaDetails} />
      
      <Stack.Screen name="ProfessorMateriaDetails" component={ProfessorMateriaDetails} /> 
    </Stack.Navigator>
  );
}