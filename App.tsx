import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { AppNavigator } from './src/navigation/AppNavigator';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
    },
  },
});

export default function App() {
  const colorScheme = useColorScheme();
  const statusBarStyle = useMemo(
    () => (colorScheme === 'dark' ? 'light' : 'dark'),
    [colorScheme],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style={statusBarStyle} />
      <AppNavigator />
    </QueryClientProvider>
  );
}
