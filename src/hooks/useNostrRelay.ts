import { useEffect, useState } from 'react';
import { useRelayService } from '@/services/relayService';

export const useNostrRelay = () => {
  const relayService = useRelayService();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Auto-connect to relays when hook is first used
    if (!relayService.connected && !isInitialized) {
      setIsInitialized(true);
      relayService.connectToRelays().catch(console.error);
    }
  }, [relayService, isInitialized]);

  return {
    ...relayService,
    isInitialized,
  };
};

// Hook to get project profiles from Nostr
export const useNostrProfiles = (pubkeys: string[]) => {
  const relayService = useRelayService();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pubkeys.length > 0 && relayService.connected) {
      setLoading(true);
      relayService.fetchProfiles(pubkeys)
        .finally(() => setLoading(false));
    }
  }, [pubkeys, relayService]);

  return {
    profiles: relayService.profiles,
    loading,
  };
};

// Hook to get project content from Nostr
export const useNostrProjectContent = (pubkeys: string[]) => {
  const relayService = useRelayService();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pubkeys.length > 0 && relayService.connected) {
      setLoading(true);
      relayService.fetchContent(pubkeys)
        .finally(() => setLoading(false));
    }
  }, [pubkeys, relayService]);

  return {
    content: relayService.projectContents,
    loading,
  };
};
