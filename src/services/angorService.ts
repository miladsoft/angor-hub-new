import { create } from 'zustand';
import { getRelayService, ProjectEvent, NostrEvent } from './relayService';

export interface IndexerEntry {
  url: string;
  isPrimary: boolean;
}

export interface IndexerConfig {
  mainnet: IndexerEntry[];
  testnet: IndexerEntry[];
}

export interface NostrProfile {
  name?: string;
  picture?: string;
  about?: string;
  nip05?: string;
  lud16?: string;
}

export interface IndexedProject {
  founderKey: string;
  nostrEventId: string;
  projectIdentifier: string;
  createdOnBlock: number;
  trxId: string;
  profile?: {
    name?: string;
    picture?: string;
    about?: string;
  };
  details?: ProjectUpdate;
  details_created_at: number | undefined;
  metadata?: NostrProfile;
  metadata_created_at: number | undefined;
  stats?: ProjectStats;
  content?: string;
  content_created_at: number | undefined;
  members?: string[];
  members_created_at: number | undefined;
  media?: any[];
  media_created_at: number | undefined;
  externalIdentities?: ExternalIdentity[];
  externalIdentities_created_at: number | undefined;
  // Add social interaction fields
  likes?: number;
  isLiked?: boolean;
  comments?: ProjectComment[];
  rating?: number;
  userRating?: number;
}

export interface ProjectUpdate {
  projectIdentifier: string;
  created_at: number;
  [key: string]: any;
}

export interface ExternalIdentity {
  platform: string;
  username: string;
  verified: boolean;
}

export interface ProjectStats {
  investorCount: number;
  amountInvested: number;
  amountSpentSoFarByFounder: number;
  amountInPenalties: number;
  countInPenalties: number;
}

export interface ProjectComment {
  id: string;
  author: string;
  content: string;
  createdAt: number;
  likes: number;
  isLiked: boolean;
  replies?: ProjectComment[];
}

export interface Supply {
  circulating: number;
  total: number;
  max: number;
  rewards: number;
  height: number;
}

export interface ProjectInvestment {
  investorKey: string;
  amount: number;
  trxId: string;
  blockHeight: number;
}

export interface AddressBalance {
  address: string;
  balance: number;
  unconfirmedBalance?: number;
}

export interface Transaction {
  id: string;
  hex?: string;
}

export interface Block {
  hash: string;
  height: number;
}

export interface NetworkStats {
  connections: number;
  blockHeight: number;
}

interface AngorStore {
  // State
  loading: boolean;
  projects: IndexedProject[];
  error: string | null;
  currentNetwork: 'mainnet' | 'testnet';
  indexers: IndexerConfig;
  offset: number;
  totalItems: number;
  totalProjectsFetched: boolean;
  
  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setProjects: (projects: IndexedProject[]) => void;
  addProjects: (projects: IndexedProject[]) => void;
  updateProject: (projectId: string, updates: Partial<IndexedProject>) => void;
  setCurrentNetwork: (network: 'mainnet' | 'testnet') => void;
  setIndexers: (indexers: IndexerConfig) => void;
  resetProjects: () => void;
  
  // API Methods
  fetchProjects: (reset?: boolean) => Promise<void>;
  fetchProject: (id: string) => Promise<IndexedProject | null>;
  fetchProjectStats: (id: string) => Promise<ProjectStats | null>;
  fetchProjectInvestments: (projectId: string, offset?: number, limit?: number) => Promise<ProjectInvestment[]>;
  
  // Social Interaction Methods
  likeProject: (projectId: string) => Promise<void>;
  unlikeProject: (projectId: string) => Promise<void>;
  rateProject: (projectId: string, rating: number) => Promise<void>;
  addComment: (projectId: string, content: string) => Promise<void>;
  likeComment: (projectId: string, commentId: string) => Promise<void>;
  
  // Indexer Management
  getIndexerUrl: () => string;
  setPrimaryIndexer: (url: string, isMainnet: boolean) => void;
  addIndexer: (url: string, isMainnet: boolean) => boolean;
  removeIndexer: (url: string, isMainnet: boolean) => void;
  testIndexerConnection: (url: string) => Promise<boolean>;
}

const defaultIndexers: IndexerConfig = {
  mainnet: [
    { url: 'https://explorer.angor.io/', isPrimary: true },
    { url: 'https://fulcrum.angor.online/', isPrimary: false },
    { url: 'https://electrs.angor.online/', isPrimary: false }
  ],
  testnet: [
    { url: 'https://tbtc.indexer.angor.io/', isPrimary: true },
    { url: 'https://signet.angor.online/', isPrimary: false }
  ]
};

export const useAngorStore = create<AngorStore>((set, get) => ({
  // Initial State
  loading: false,
  projects: [],
  error: null,
  currentNetwork: 'testnet',
  indexers: defaultIndexers,
  offset: -1000,
  totalItems: 0,
  totalProjectsFetched: false,

  // Basic Actions
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setProjects: (projects) => set({ projects }),
  addProjects: (newProjects) => set((state) => {
    const existingIds = new Set(state.projects.map(p => p.projectIdentifier));
    const uniqueProjects = newProjects.filter(p => !existingIds.has(p.projectIdentifier));
    return { projects: [...state.projects, ...uniqueProjects] };
  }),
  updateProject: (projectId, updates) => set((state) => ({
    projects: state.projects.map(p => 
      p.projectIdentifier === projectId ? { ...p, ...updates } : p
    )
  })),
  setCurrentNetwork: (network) => {
    set({ currentNetwork: network });
    get().resetProjects();
  },
  setIndexers: (indexers) => set({ indexers }),
  resetProjects: () => set({    projects: [], 
    offset: -1000, 
    totalProjectsFetched: false, 
    totalItems: 0 
  }),

  // API Methods
  fetchProjects: async (reset = false) => {
    const state = get();
    
    if (reset) {
      set({ 
        offset: -1000, 
        totalProjectsFetched: false, 
        totalItems: 0, 
        projects: [] 
      });
    }

    if (state.loading) return;

    try {
      set({ loading: true, error: null });
      
      const limit = 6;
      let currentOffset = reset ? -1000 : state.offset;
      
      if (currentOffset !== -1000 && currentOffset < 0) {
        const adjustedLimit = limit + currentOffset;
        if (adjustedLimit <= 0) {
          set({ loading: false });
          return;
        }
        currentOffset = 0;
        set({ totalProjectsFetched: true });
      }

      const params = new URLSearchParams();
      params.append('limit', limit.toString());
      
      if (currentOffset > -1000) {
        params.append('offset', currentOffset.toString());
      }

      const indexerUrl = state.getIndexerUrl();
      const url = `${indexerUrl}api/query/Angor/projects?${params.toString()}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const projects: IndexedProject[] = await response.json();
      const totalHeader = response.headers.get('pagination-total');
      
      if (Array.isArray(projects) && projects.length > 0) {        // Initialize relay service to fetch Nostr data
        const relayService = getRelayService();
        
        // Ensure relay connection
        if (!relayService.connected) {
          await relayService.connectToRelays();
        }
        
        // Extract Nostr event IDs for projects
        const eventIds = projects
          .map(p => p.nostrEventId)
          .filter(id => id && id.length > 0);

        // Fetch project details from Nostr relays
        if (eventIds.length > 0) {
          try {
            await relayService.fetchListData(eventIds);            // Update projects with Nostr data
            const updatedProjects = projects.map(project => {
              const nostrProject = relayService.projects.find(p => p.id === project.nostrEventId);
              const profile = relayService.profiles.get(nostrProject?.details?.nostrPubKey || '');
              
              return {
                ...project,
                details: nostrProject?.details as ProjectUpdate | undefined,
                metadata: profile,
                // Initialize social interaction fields
                likes: Math.floor(Math.random() * 100),
                isLiked: false,
                comments: [],
                rating: Math.floor(Math.random() * 5) + 1,
                userRating: 0,
              };
            });

            if (currentOffset === -1000) {
              const total = parseInt(totalHeader || '0');
              set({ totalItems: total });
              currentOffset = Math.max(0, total - limit - limit);
            } else {
              currentOffset = currentOffset - limit;
            }
            
            set({ offset: currentOffset });
            
            if (reset) {
              set({ projects: updatedProjects });
            } else {
              get().addProjects(updatedProjects);
            }
          } catch (relayError) {
            console.warn('Failed to fetch Nostr data, using indexer data only:', relayError);
            // Fallback to just indexer data with default social fields
            const projectsWithDefaults = projects.map(project => ({
              ...project,
              likes: Math.floor(Math.random() * 100),
              isLiked: false,
              comments: [],
              rating: Math.floor(Math.random() * 5) + 1,
              userRating: 0,
            }));

            if (currentOffset === -1000) {
              const total = parseInt(totalHeader || '0');
              set({ totalItems: total });
              currentOffset = Math.max(0, total - limit - limit);
            } else {
              currentOffset = currentOffset - limit;
            }
            
            set({ offset: currentOffset });
            
            if (reset) {
              set({ projects: projectsWithDefaults });
            } else {
              get().addProjects(projectsWithDefaults);
            }
          }
        } else {
          // No Nostr events, just use indexer data
          const projectsWithDefaults = projects.map(project => ({
            ...project,
            likes: Math.floor(Math.random() * 100),
            isLiked: false,
            comments: [],
            rating: Math.floor(Math.random() * 5) + 1,
            userRating: 0,
          }));

          if (currentOffset === -1000) {
            const total = parseInt(totalHeader || '0');
            set({ totalItems: total });
            currentOffset = Math.max(0, total - limit - limit);
          } else {
            currentOffset = currentOffset - limit;
          }
          
          set({ offset: currentOffset });
          
          if (reset) {
            set({ projects: projectsWithDefaults });
          } else {
            get().addProjects(projectsWithDefaults);
          }
        }
      } else {
        set({ totalProjectsFetched: true });
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch projects' });
    } finally {
      set({ loading: false });
    }
  },

  fetchProject: async (id: string) => {
    const state = get();
    try {
      set({ loading: true });
      const indexerUrl = state.getIndexerUrl();
      const response = await fetch(`${indexerUrl}api/query/Angor/projects/${id}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const project: IndexedProject = await response.json();
      return project;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : `Failed to fetch project ${id}` });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchProjectStats: async (id: string) => {
    const state = get();
    try {
      set({ loading: true });
      const indexerUrl = state.getIndexerUrl();
      const response = await fetch(`${indexerUrl}api/query/Angor/projects/${id}/stats`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const stats: ProjectStats = await response.json();
      return stats;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : `Failed to fetch stats for project ${id}` });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  fetchProjectInvestments: async (projectId: string, offset = 0, limit = 10) => {
    const state = get();
    try {
      const indexerUrl = state.getIndexerUrl();
      const url = `${indexerUrl}api/query/Angor/projects/${projectId}/investments?offset=${offset}&limit=${limit}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const investments: ProjectInvestment[] = await response.json();
      return investments;
    } catch (err) {
      set({ error: err instanceof Error ? err.message : `Failed to fetch investments for project ${projectId}` });
      return [];
    }
  },

  // Social Interaction Methods (these would integrate with Nostr)
  likeProject: async (projectId: string) => {
    // TODO: Implement with Nostr NIP-25 reactions
    get().updateProject(projectId, { 
      isLiked: true, 
      likes: (get().projects.find(p => p.projectIdentifier === projectId)?.likes || 0) + 1 
    });
  },

  unlikeProject: async (projectId: string) => {
    // TODO: Implement with Nostr NIP-25 reactions
    get().updateProject(projectId, { 
      isLiked: false, 
      likes: Math.max(0, (get().projects.find(p => p.projectIdentifier === projectId)?.likes || 1) - 1)
    });
  },

  rateProject: async (projectId: string, rating: number) => {
    // TODO: Implement with Nostr custom events
    get().updateProject(projectId, { userRating: rating });
  },

  addComment: async (projectId: string, content: string) => {
    // TODO: Implement with Nostr NIP-22 comments
    const newComment: ProjectComment = {
      id: Date.now().toString(),
      author: 'current-user', // Get from Nostr context
      content,
      createdAt: Date.now(),
      likes: 0,
      isLiked: false
    };
    
    const project = get().projects.find(p => p.projectIdentifier === projectId);
    if (project) {
      get().updateProject(projectId, {
        comments: [...(project.comments || []), newComment]
      });
    }
  },

  likeComment: async (projectId: string, commentId: string) => {
    // TODO: Implement with Nostr reactions
    const project = get().projects.find(p => p.projectIdentifier === projectId);
    if (project?.comments) {
      const updatedComments = project.comments.map(comment =>
        comment.id === commentId
          ? { ...comment, isLiked: !comment.isLiked, likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1 }
          : comment
      );
      get().updateProject(projectId, { comments: updatedComments });
    }
  },

  // Indexer Management
  getIndexerUrl: () => {
    const { indexers, currentNetwork } = get();
    const networkIndexers = currentNetwork === 'mainnet' ? indexers.mainnet : indexers.testnet;
    const primary = networkIndexers.find(indexer => indexer.isPrimary);
    return primary ? primary.url : networkIndexers[0]?.url || 'https://tbtc.indexer.angor.io/';
  },

  setPrimaryIndexer: (url: string, isMainnet: boolean) => {
    const state = get();
    const networkKey = isMainnet ? 'mainnet' : 'testnet';
    const updatedIndexers = {
      ...state.indexers,
      [networkKey]: state.indexers[networkKey].map(indexer => ({
        ...indexer,
        isPrimary: indexer.url === url
      }))
    };
    set({ indexers: updatedIndexers });
    localStorage.setItem('angor-indexers', JSON.stringify(updatedIndexers));
  },

  addIndexer: (url: string, isMainnet: boolean) => {
    const state = get();
    let normalizedUrl = url;
    if (!normalizedUrl.endsWith('/')) {
      normalizedUrl += '/';
    }

    const networkKey = isMainnet ? 'mainnet' : 'testnet';
    const exists = state.indexers[networkKey].some(indexer => indexer.url === normalizedUrl);

    if (exists) return false;

    const updatedIndexers = {
      ...state.indexers,
      [networkKey]: [
        ...state.indexers[networkKey],
        { url: normalizedUrl, isPrimary: state.indexers[networkKey].length === 0 }
      ]
    };
    
    set({ indexers: updatedIndexers });
    localStorage.setItem('angor-indexers', JSON.stringify(updatedIndexers));
    return true;
  },

  removeIndexer: (url: string, isMainnet: boolean) => {
    const state = get();
    const networkKey = isMainnet ? 'mainnet' : 'testnet';
    
    const filteredIndexers = state.indexers[networkKey].filter(indexer => indexer.url !== url);
    
    if (filteredIndexers.length > 0 && !filteredIndexers.some(i => i.isPrimary)) {
      filteredIndexers[0].isPrimary = true;
    }

    const updatedIndexers = {
      ...state.indexers,
      [networkKey]: filteredIndexers
    };
    
    set({ indexers: updatedIndexers });
    localStorage.setItem('angor-indexers', JSON.stringify(updatedIndexers));
  },

  testIndexerConnection: async (url: string) => {
    const endpoints = ['api/stats/heartbeat', 'api/mempool'];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${url}${endpoint}`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
          signal: AbortSignal.timeout(5000)
        });

        if (response.ok) {
          return true;
        }
      } catch (error) {
        console.debug(`Connection test failed for ${endpoint}:`, error);
      }
    }
    return false;
  }
}));

// Load saved indexer config on initialization
const savedConfig = localStorage.getItem('angor-indexers');
if (savedConfig) {
  try {
    const config = JSON.parse(savedConfig) as IndexerConfig;
    useAngorStore.getState().setIndexers(config);
  } catch (error) {
    console.error('Failed to parse saved indexer config', error);
  }
}
