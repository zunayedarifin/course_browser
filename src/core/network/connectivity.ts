import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export function useIsOnline(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? false;
      const reachable = state.isInternetReachable;
      setIsOnline(connected && (reachable === null || reachable === true));
    });

    void NetInfo.fetch().then((state) => {
      const connected = state.isConnected ?? false;
      const reachable = state.isInternetReachable;
      setIsOnline(connected && (reachable === null || reachable === true));
    });

    return unsubscribe;
  }, []);

  return isOnline;
}
