import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { RootStackParamList } from './routes';
import { HomeScreen } from '../screens/HomeScreen';
import { QuizPlayScreen } from '../screens/QuizPlayScreen';
import { QuizSetupScreen } from '../screens/QuizSetupScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Defines root stack navigation flow for the quiz app. */
export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Quiz Home' }} />
        <Stack.Screen name="QuizSetup" component={QuizSetupScreen} options={{ title: 'Quiz Setup' }} />
        <Stack.Screen name="QuizPlay" component={QuizPlayScreen} options={{ title: 'Quiz Play' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
