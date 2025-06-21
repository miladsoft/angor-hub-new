import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useEffect } from 'react';

export interface NostrEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

export interface NostrFilter {
  ids?: string[];
  authors?: string[];
  kinds?: number[];
  since?: number;
  until?: number;
  limit?: number;
  [key: string]: any;
}

class SimpleNostrRelay {
  private ws: WebSocket | null = null;
  private url: string;
  private subscriptions = new Map<string, any>();
  private connected = false;

  constructor(url: string) {
    this.url = url;
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      
      this.ws.onopen = () => {
        this.connected = true;
        resolve();
      };
      
      this.ws.onerror = (error) => {
        reject(error);
      };
      
      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      };
    });
  }

  private handleMessage(message: any[]) {
    const [type, subscriptionId, ...rest] = message;
    
    if (type === 'EVENT' && rest.length > 0) {
      const event = rest[0];
      const subscription = this.subscriptions.get(subscriptionId);
      if (subscription && subscription.onevent) {
        subscription.onevent(event);
      }
    } else if (type === 'EOSE') {
      const subscription = this.subscriptions.get(subscriptionId);
      if (subscription && subscription.oneose) {
        subscription.oneose();
      }
    }
  }

  req(filters: NostrFilter[], callbacks: { onevent?: (event: NostrEvent) => void; oneose?: () => void }) {
    if (!this.ws || !this.connected) {
      throw new Error('Relay not connected');
    }

    const subscriptionId = Math.random().toString(36).substring(7);
    this.subscriptions.set(subscriptionId, callbacks);

    const message = ['REQ', subscriptionId, ...filters];
    this.ws.send(JSON.stringify(message));

    return {
      close: () => {
        this.subscriptions.delete(subscriptionId);
        if (this.ws && this.connected) {
          this.ws.send(JSON.stringify(['CLOSE', subscriptionId]));
        }
      }
    };
  }

  close() {
    if (this.ws) {
      this.ws.close();
      this.connected = false;
    }
  }
}

export interface ProfileUpdate {
  pubkey: string;
  profile: any;
  event: NostrEvent;
}

export interface ProjectUpdate {
  founderKey: string;
  founderRecoveryKey: string;
  projectIdentifier: string;
  nostrPubKey: string;
  startDate: number;
  endDate: number;
  penaltyDays: number;
  expiryDate: number;
  targetAmount: number;
  stages: { amountToRelease: number; releaseDate: number }[];
  projectSeeders: { threshold: number; secretHashes: string[] }[];
}

export interface ProjectEvent extends NostrEvent {
  details?: {
    nostrPubKey: string;
    projectIdentifier: string;
    [key: string]: any;
  };
  metadata?: any;
}

interface RelayState {
  // State
  relayUrls: string[];
  projects: ProjectEvent[];
  profiles: Map<string, any>;
  projectContents: Map<string, any>;
  loading: boolean;
  connected: boolean;
  error: string | null;
    // Relay connections
  relays: Map<string, SimpleNostrRelay>;
  
  // Actions
  setRelayUrls: (urls: string[]) => void;
  addProject: (project: ProjectEvent) => void;
  updateProfile: (pubkey: string, profile: any) => void;
  updateProjectContent: (pubkey: string, content: any) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setConnected: (connected: boolean) => void;
  
  // Relay operations
  connectToRelays: () => Promise<void>;
  disconnectFromRelays: () => void;
  reconnectToRelays: () => Promise<void>;
  
  // Data fetching
  fetchListData: (ids: string[]) => Promise<void>;
  fetchData: (ids: string[]) => Promise<void>;
  fetchProfiles: (pubkeys: string[]) => Promise<void>;
  fetchContent: (pubkeys: string[]) => Promise<void>;
  
  // Storage
  saveRelaysToStorage: () => void;
  loadRelaysFromStorage: () => void;
  getDefaultRelays: () => string[];
}

const defaultRelays = [
  'wss://relay.damus.io',
  'wss://relay.primal.net', 
  'wss://nos.lol',
  'wss://relay.angor.io',
  'wss://relay2.angor.io'
];

export const useRelayStore = create<RelayState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    relayUrls: [...defaultRelays],
    projects: [],
    profiles: new Map(),
    projectContents: new Map(),
    loading: false,
    connected: false,
    error: null,
    relays: new Map(),

    // Actions
    setRelayUrls: (urls: string[]) => {
      set({ relayUrls: urls });
      get().saveRelaysToStorage();
    },

    addProject: (project: ProjectEvent) => {
      set((state) => ({
        projects: [...state.projects.filter(p => p.id !== project.id), project]
      }));
    },

    updateProfile: (pubkey: string, profile: any) => {
      set((state) => {
        const newProfiles = new Map(state.profiles);
        newProfiles.set(pubkey, profile);
        return { profiles: newProfiles };
      });
    },

    updateProjectContent: (pubkey: string, content: any) => {
      set((state) => {
        const newContents = new Map(state.projectContents);
        newContents.set(pubkey, content);
        return { projectContents: newContents };
      });
    },

    setLoading: (loading: boolean) => set({ loading }),
    setError: (error: string | null) => set({ error }),
    setConnected: (connected: boolean) => set({ connected }),

    // Relay operations
    connectToRelays: async () => {
      const { relayUrls, setLoading, setError, setConnected } = get();
      setLoading(true);
      setError(null);      try {
        const newRelays = new Map<string, SimpleNostrRelay>();
        
        await Promise.all(
          relayUrls.map(async (url) => {
            try {
              const relay = new SimpleNostrRelay(url);
              await relay.connect();
              newRelays.set(url, relay);
            } catch (error) {
              console.warn(`Failed to connect to relay ${url}:`, error);
            }
          })
        );

        set({ relays: newRelays });
        setConnected(newRelays.size > 0);
        
        if (newRelays.size === 0) {
          throw new Error('Failed to connect to any relays');
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to connect to relays');
        setConnected(false);
      } finally {
        setLoading(false);
      }
    },

    disconnectFromRelays: () => {
      const { relays } = get();
      
      relays.forEach((relay) => {
        try {
          relay.close();
        } catch (error) {
          console.warn('Error closing relay:', error);
        }
      });

      set({ 
        relays: new Map(), 
        connected: false 
      });
    },

    reconnectToRelays: async () => {
      const { disconnectFromRelays, connectToRelays } = get();
      disconnectFromRelays();
      await connectToRelays();
    },

    // Data fetching
    fetchListData: async (ids: string[]) => {
      const { relays, connected, addProject, fetchProfiles } = get();
      
      if (!connected || relays.size === 0) {
        await get().connectToRelays();
      }

      try {
        const filter: NostrFilter = {
          kinds: [30078, 3030],
          ids: ids,
        };

        const events = new Set<NostrEvent>();
        const promises: Promise<void>[] = [];

        relays.forEach((relay) => {
          const promise = new Promise<void>((resolve) => {
            const subscription = relay.req([filter], {
              onevent: (event: NostrEvent) => {
                events.add(event);
                try {
                  const projectDetails = JSON.parse(event.content);
                  if (projectDetails.nostrPubKey) {
                    fetchProfiles([projectDetails.nostrPubKey]);
                  }
                  
                  const projectEvent: ProjectEvent = {
                    ...event,
                    details: projectDetails
                  };
                  addProject(projectEvent);
                } catch (error) {
                  console.error('Failed to parse project details:', error);
                }
              },
              oneose: () => {
                subscription.close();
                resolve();
              }
            });

            // Timeout after 10 seconds
            setTimeout(() => {
              subscription.close();
              resolve();
            }, 10000);
          });
          promises.push(promise);
        });

        await Promise.all(promises);
      } catch (error) {
        console.error('Error fetching list data:', error);
        get().setError(error instanceof Error ? error.message : 'Failed to fetch list data');
      }
    },

    fetchData: async (ids: string[]) => {
      const { relays, connected, addProject, fetchProfiles, fetchContent } = get();
      
      if (!connected || relays.size === 0) {
        await get().connectToRelays();
      }

      try {
        const filter: NostrFilter = {
          ids: ids,
        };

        relays.forEach((relay) => {
          const subscription = relay.req([filter], {
            onevent: (event: NostrEvent) => {
              try {
                const projectDetails = JSON.parse(event.content);
                if (projectDetails.nostrPubKey) {
                  fetchProfiles([projectDetails.nostrPubKey]);
                  fetchContent([projectDetails.nostrPubKey]);
                }
                
                const projectEvent: ProjectEvent = {
                  ...event,
                  details: projectDetails
                };
                addProject(projectEvent);
              } catch (error) {
                console.error('Failed to parse project details:', error);
              }
            },
            oneose: () => {
              subscription.close();
            }
          });

          // Timeout after 5 seconds
          setTimeout(() => {
            subscription.close();
          }, 5000);
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        get().setError(error instanceof Error ? error.message : 'Failed to fetch data');
      }
    },

    fetchProfiles: async (pubkeys: string[]) => {
      const { relays, connected, updateProfile } = get();
      
      if (!connected || relays.size === 0) {
        await get().connectToRelays();
      }

      try {
        const filter: NostrFilter = {
          kinds: [0],
          authors: pubkeys,
          limit: 1,
        };

        const promises: Promise<void>[] = [];

        relays.forEach((relay) => {
          const promise = new Promise<void>((resolve) => {
            const subscription = relay.req([filter], {
              onevent: (event: NostrEvent) => {
                try {
                  const profile = JSON.parse(event.content);
                  updateProfile(event.pubkey, profile);
                } catch (error) {
                  console.error('Failed to parse profile:', error);
                }
              },
              oneose: () => {
                subscription.close();
                resolve();
              }
            });

            // Timeout after 5 seconds
            setTimeout(() => {
              subscription.close();
              resolve();
            }, 5000);
          });
          promises.push(promise);
        });

        await Promise.all(promises);
      } catch (error) {
        console.error('Error fetching profiles:', error);
      }
    },

    fetchContent: async (pubkeys: string[]) => {
      const { relays, connected, updateProjectContent } = get();
      
      if (!connected || relays.size === 0) {
        await get().connectToRelays();
      }

      try {
        const filters: NostrFilter[] = [
          {
            kinds: [30078], // App-specific data
            authors: pubkeys,
            '#d': ['angor:project'],
            limit: 1,
          },
          {
            kinds: [30078],
            authors: pubkeys,
            '#d': ['angor:media'],
            limit: 1,
          },
          {
            kinds: [30078],
            authors: pubkeys,
            '#d': ['angor:members'],
            limit: 1,
          }
        ];

        const promises: Promise<void>[] = [];

        relays.forEach((relay) => {
          const promise = new Promise<void>((resolve) => {
            const subscription = relay.req(filters, {
              onevent: (event: NostrEvent) => {
                try {
                  const content = JSON.parse(event.content);
                  const dTag = event.tags.find(tag => tag[0] === 'd')?.[1];
                  updateProjectContent(`${event.pubkey}:${dTag}`, content);
                } catch (error) {
                  console.error('Failed to parse content:', error);
                }
              },
              oneose: () => {
                subscription.close();
                resolve();
              }
            });

            // Timeout after 5 seconds
            setTimeout(() => {
              subscription.close();
              resolve();
            }, 5000);
          });
          promises.push(promise);
        });

        await Promise.all(promises);
      } catch (error) {
        console.error('Error fetching content:', error);
      }
    },

    // Storage operations
    saveRelaysToStorage: () => {
      const { relayUrls } = get();
      localStorage.setItem('angor-hub-relays', JSON.stringify(relayUrls));
    },

    loadRelaysFromStorage: () => {
      try {
        const saved = localStorage.getItem('angor-hub-relays');
        if (saved) {
          const urls = JSON.parse(saved);
          set({ relayUrls: urls });
        }
      } catch (error) {
        console.error('Failed to load relays from storage:', error);
        set({ relayUrls: [...defaultRelays] });
      }
    },

    getDefaultRelays: () => [...defaultRelays],
  }))
);

// Initialize relays from storage when the store is created
useRelayStore.getState().loadRelaysFromStorage();

// Auto-connect outside of React
let autoConnectPromise: Promise<void> | null = null;

// Hook for React components
export const useRelayService = () => {
  const store = useRelayStore();
    // Auto-connect when the store is first accessed in a component
  useEffect(() => {
    if (!store.connected) {
      store.connectToRelays().catch(console.error);
    }
  }, [store.connected]);
  
  return store;
};

// For non-React usage (like in Zustand stores)
export const getRelayService = () => {
  const store = useRelayStore.getState();
  // Auto-connect if not already connected
  if (!store.connected && !autoConnectPromise) {
    autoConnectPromise = store.connectToRelays();
  }
  return store;
};
