import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { getTheme } from '../constants/theme';
import CourseDetailScreen from '../features/courses/presentation/screens/CourseDetailScreen';
import CourseListScreen from '../features/courses/presentation/screens/CourseListScreen';
import { RootStackParamList, ROUTES } from './routes';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['coursebrowser://'],
  config: {
    screens: {
      [ROUTES.CourseList]: '',
      [ROUTES.CourseDetail]: 'courses/:courseId',
    },
  },
};

export function AppNavigator() {
  const colorScheme = useColorScheme();
  const theme = useMemo(() => getTheme(colorScheme), [colorScheme]);

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName={ROUTES.CourseList}
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen
          name={ROUTES.CourseList}
          component={CourseListScreen}
          options={{ title: 'Course Browser' }}
        />
        <Stack.Screen
          name={ROUTES.CourseDetail}
          component={CourseDetailScreen}
          options={{ title: 'Course Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
