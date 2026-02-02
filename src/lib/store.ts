import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Brand,
  BrandColor,
  BrandTypography,
  BrandAsset,
  BrandTone,
  ExtractedBrandElements,
  Workspace,
  WorkspaceWithBrand,
  BannerMode,
  Template,
  IndustryType,
  LayoutType,
  AnimationPresetType,
  HTML5Layer,
  AnimationConfig,
  ExportSettings,
  HTML5BannerConfig,
} from './types';

interface BrandConfigState {
  currentBrand: Brand | null;
  colors: BrandColor[];
  typography: BrandTypography[];
  assets: BrandAsset[];
  tone: BrandTone | null;
  extractedElements: ExtractedBrandElements | null;
  isExtracting: boolean;
  selectedAiProvider: 'gpt-5' | 'gemini-pro';
  logoUrl: string | null;
  
  setCurrentBrand: (brand: Brand | null) => void;
  setColors: (colors: BrandColor[]) => void;
  setTypography: (typography: BrandTypography[]) => void;
  setAssets: (assets: BrandAsset[]) => void;
  setTone: (tone: BrandTone | null) => void;
  setExtractedElements: (elements: ExtractedBrandElements | null) => void;
  setIsExtracting: (isExtracting: boolean) => void;
  setSelectedAiProvider: (provider: 'gpt-5' | 'gemini-pro') => void;
  setLogoUrl: (url: string | null) => void;
  resetConfig: () => void;
}

export const useBrandConfigStore = create<BrandConfigState>((set) => ({
  currentBrand: null,
  colors: [],
  typography: [],
  assets: [],
  tone: null,
  extractedElements: null,
  isExtracting: false,
  selectedAiProvider: 'gpt-5',
  logoUrl: null,
  
  setCurrentBrand: (brand) => set({ currentBrand: brand }),
  setColors: (colors) => set({ colors }),
  setTypography: (typography) => set({ typography }),
  setAssets: (assets) => set({ assets }),
  setTone: (tone) => set({ tone }),
  setExtractedElements: (elements) => set({ extractedElements: elements }),
  setIsExtracting: (isExtracting) => set({ isExtracting }),
  setSelectedAiProvider: (provider) => set({ selectedAiProvider: provider }),
  setLogoUrl: (url) => set({ logoUrl: url }),
  resetConfig: () => set({
    currentBrand: null,
    colors: [],
    typography: [],
    assets: [],
    tone: null,
    extractedElements: null,
    isExtracting: false,
    logoUrl: null,
  }),
}));

interface GeneratorState {
  selectedSizes: string[];
  generatedBanners: Array<{ size: string; imageUrl: string; prompt: string }>;
  isGenerating: boolean;
  
  setSelectedSizes: (sizes: string[]) => void;
  toggleSize: (size: string) => void;
  setGeneratedBanners: (banners: Array<{ size: string; imageUrl: string; prompt: string }>) => void;
  addGeneratedBanner: (banner: { size: string; imageUrl: string; prompt: string }) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  clearBanners: () => void;
}

export const useGeneratorStore = create<GeneratorState>((set) => ({
  selectedSizes: [],
  generatedBanners: [],
  isGenerating: false,

  setSelectedSizes: (sizes) => set({ selectedSizes: sizes }),
  toggleSize: (size) => set((state) => ({
    selectedSizes: state.selectedSizes.includes(size)
      ? state.selectedSizes.filter((s) => s !== size)
      : [...state.selectedSizes, size],
  })),
  setGeneratedBanners: (banners) => set({ generatedBanners: banners }),
  addGeneratedBanner: (banner) => set((state) => ({
    generatedBanners: [...state.generatedBanners, banner],
  })),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  clearBanners: () => set({ generatedBanners: [] }),
}));

// =====================================================
// WORKSPACE STORE
// =====================================================

interface WorkspaceState {
  workspaces: WorkspaceWithBrand[];
  currentWorkspace: WorkspaceWithBrand | null;
  isLoading: boolean;
  error: string | null;

  setWorkspaces: (workspaces: WorkspaceWithBrand[]) => void;
  setCurrentWorkspace: (workspace: WorkspaceWithBrand | null) => void;
  addWorkspace: (workspace: WorkspaceWithBrand) => void;
  updateWorkspace: (id: string, updates: Partial<Workspace>) => void;
  removeWorkspace: (id: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  getWorkspaceBySlug: (slug: string) => WorkspaceWithBrand | undefined;
  getDefaultWorkspace: () => WorkspaceWithBrand | undefined;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      workspaces: [],
      currentWorkspace: null,
      isLoading: false,
      error: null,

      setWorkspaces: (workspaces) => set({ workspaces }),
      setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),
      addWorkspace: (workspace) =>
        set((state) => ({
          workspaces: [...state.workspaces, workspace],
        })),
      updateWorkspace: (id, updates) =>
        set((state) => ({
          workspaces: state.workspaces.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
          currentWorkspace:
            state.currentWorkspace?.id === id
              ? { ...state.currentWorkspace, ...updates }
              : state.currentWorkspace,
        })),
      removeWorkspace: (id) =>
        set((state) => ({
          workspaces: state.workspaces.filter((w) => w.id !== id),
          currentWorkspace:
            state.currentWorkspace?.id === id ? null : state.currentWorkspace,
        })),
      setIsLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      getWorkspaceBySlug: (slug) => get().workspaces.find((w) => w.slug === slug),
      getDefaultWorkspace: () => get().workspaces.find((w) => w.is_default),
    }),
    {
      name: 'workspace-storage',
      partialize: (state) => ({
        currentWorkspace: state.currentWorkspace,
      }),
    }
  )
);

// =====================================================
// HTML5 BANNER STORE
// =====================================================

const defaultExportSettings: ExportSettings = {
  includeClickTag: true,
  clickTagType: 'google',
  clickTagUrl: '',
  minifyHtml: true,
  minifyJs: true,
  inlineAssets: true,
};

const defaultAnimationConfig: AnimationConfig = {
  totalDuration: 10,
  loop: true,
  loopDelay: 2,
  timeline: [],
  defaultEase: 'power2.out',
};

interface HTML5BannerState {
  bannerMode: BannerMode;
  layers: HTML5Layer[];
  animationConfig: AnimationConfig;
  exportSettings: ExportSettings;
  selectedLayerId: string | null;
  isPlaying: boolean;
  currentTime: number;
  generatedHTML5Banners: HTML5BannerConfig[];
  isGeneratingHTML5: boolean;

  // Template selections
  selectedIndustry: IndustryType | null;
  selectedLayout: LayoutType | null;
  selectedAnimationPreset: AnimationPresetType | null;
  selectedTemplate: Template | null;

  // Actions
  setBannerMode: (mode: BannerMode) => void;
  setLayers: (layers: HTML5Layer[]) => void;
  addLayer: (layer: HTML5Layer) => void;
  updateLayer: (id: string, updates: Partial<HTML5Layer>) => void;
  removeLayer: (id: string) => void;
  reorderLayers: (fromIndex: number, toIndex: number) => void;
  setSelectedLayerId: (id: string | null) => void;
  setAnimationConfig: (config: AnimationConfig) => void;
  updateAnimationEntry: (id: string, updates: Partial<AnimationConfig['timeline'][0]>) => void;
  addAnimationEntry: (entry: AnimationConfig['timeline'][0]) => void;
  removeAnimationEntry: (id: string) => void;
  setExportSettings: (settings: ExportSettings) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setGeneratedHTML5Banners: (banners: HTML5BannerConfig[]) => void;
  addGeneratedHTML5Banner: (banner: HTML5BannerConfig) => void;
  setIsGeneratingHTML5: (isGenerating: boolean) => void;
  clearHTML5Banners: () => void;

  // Template actions
  setSelectedIndustry: (industry: IndustryType | null) => void;
  setSelectedLayout: (layout: LayoutType | null) => void;
  setSelectedAnimationPreset: (preset: AnimationPresetType | null) => void;
  setSelectedTemplate: (template: Template | null) => void;
  clearTemplateSelections: () => void;

  // Reset
  resetHTML5State: () => void;
}

export const useHTML5BannerStore = create<HTML5BannerState>((set, get) => ({
  bannerMode: 'image',
  layers: [],
  animationConfig: defaultAnimationConfig,
  exportSettings: defaultExportSettings,
  selectedLayerId: null,
  isPlaying: false,
  currentTime: 0,
  generatedHTML5Banners: [],
  isGeneratingHTML5: false,
  selectedIndustry: null,
  selectedLayout: null,
  selectedAnimationPreset: null,
  selectedTemplate: null,

  setBannerMode: (mode) => set({ bannerMode: mode }),

  setLayers: (layers) => set({ layers }),

  addLayer: (layer) =>
    set((state) => ({
      layers: [...state.layers, layer],
    })),

  updateLayer: (id, updates) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, ...updates } : layer
      ),
    })),

  removeLayer: (id) =>
    set((state) => ({
      layers: state.layers.filter((layer) => layer.id !== id),
      selectedLayerId: state.selectedLayerId === id ? null : state.selectedLayerId,
      animationConfig: {
        ...state.animationConfig,
        timeline: state.animationConfig.timeline.filter(
          (entry) => entry.targetLayerId !== id
        ),
      },
    })),

  reorderLayers: (fromIndex, toIndex) =>
    set((state) => {
      const newLayers = [...state.layers];
      const [removed] = newLayers.splice(fromIndex, 1);
      newLayers.splice(toIndex, 0, removed);
      return { layers: newLayers };
    }),

  setSelectedLayerId: (id) => set({ selectedLayerId: id }),

  setAnimationConfig: (config) => set({ animationConfig: config }),

  updateAnimationEntry: (id, updates) =>
    set((state) => ({
      animationConfig: {
        ...state.animationConfig,
        timeline: state.animationConfig.timeline.map((entry) =>
          entry.id === id ? { ...entry, ...updates } : entry
        ),
      },
    })),

  addAnimationEntry: (entry) =>
    set((state) => ({
      animationConfig: {
        ...state.animationConfig,
        timeline: [...state.animationConfig.timeline, entry],
      },
    })),

  removeAnimationEntry: (id) =>
    set((state) => ({
      animationConfig: {
        ...state.animationConfig,
        timeline: state.animationConfig.timeline.filter((entry) => entry.id !== id),
      },
    })),

  setExportSettings: (settings) => set({ exportSettings: settings }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),

  setCurrentTime: (time) => set({ currentTime: time }),

  setGeneratedHTML5Banners: (banners) => set({ generatedHTML5Banners: banners }),

  addGeneratedHTML5Banner: (banner) =>
    set((state) => ({
      generatedHTML5Banners: [...state.generatedHTML5Banners, banner],
    })),

  setIsGeneratingHTML5: (isGenerating) => set({ isGeneratingHTML5: isGenerating }),

  clearHTML5Banners: () => set({ generatedHTML5Banners: [] }),

  setSelectedIndustry: (industry) => set({ selectedIndustry: industry }),

  setSelectedLayout: (layout) => set({ selectedLayout: layout }),

  setSelectedAnimationPreset: (preset) => set({ selectedAnimationPreset: preset }),

  setSelectedTemplate: (template) => set({ selectedTemplate: template }),

  clearTemplateSelections: () =>
    set({
      selectedIndustry: null,
      selectedLayout: null,
      selectedAnimationPreset: null,
      selectedTemplate: null,
    }),

  resetHTML5State: () =>
    set({
      layers: [],
      animationConfig: defaultAnimationConfig,
      exportSettings: defaultExportSettings,
      selectedLayerId: null,
      isPlaying: false,
      currentTime: 0,
      selectedIndustry: null,
      selectedLayout: null,
      selectedAnimationPreset: null,
      selectedTemplate: null,
    }),
}));

// =====================================================
// TEMPLATE STORE
// =====================================================

interface TemplateState {
  templates: Template[];
  userTemplates: Template[];
  isLoadingTemplates: boolean;
  templateFilter: {
    type: 'all' | 'industry' | 'layout' | 'animation' | 'composite';
    search: string;
    favoritesOnly: boolean;
  };

  setTemplates: (templates: Template[]) => void;
  setUserTemplates: (templates: Template[]) => void;
  addUserTemplate: (template: Template) => void;
  updateUserTemplate: (id: string, updates: Partial<Template>) => void;
  removeUserTemplate: (id: string) => void;
  setIsLoadingTemplates: (isLoading: boolean) => void;
  setTemplateFilter: (filter: Partial<TemplateState['templateFilter']>) => void;
  getFilteredTemplates: () => Template[];
  toggleFavorite: (id: string) => void;
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  userTemplates: [],
  isLoadingTemplates: false,
  templateFilter: {
    type: 'all',
    search: '',
    favoritesOnly: false,
  },

  setTemplates: (templates) => set({ templates }),

  setUserTemplates: (templates) => set({ userTemplates: templates }),

  addUserTemplate: (template) =>
    set((state) => ({
      userTemplates: [...state.userTemplates, template],
    })),

  updateUserTemplate: (id, updates) =>
    set((state) => ({
      userTemplates: state.userTemplates.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ) as Template[],
    })),

  removeUserTemplate: (id) =>
    set((state) => ({
      userTemplates: state.userTemplates.filter((t) => t.id !== id),
    })),

  setIsLoadingTemplates: (isLoading) => set({ isLoadingTemplates: isLoading }),

  setTemplateFilter: (filter) =>
    set((state) => ({
      templateFilter: { ...state.templateFilter, ...filter },
    })),

  getFilteredTemplates: () => {
    const { templates, userTemplates, templateFilter } = get();
    const allTemplates = [...templates, ...userTemplates];

    return allTemplates.filter((template) => {
      // Type filter
      if (templateFilter.type !== 'all' && template.type !== templateFilter.type) {
        return false;
      }

      // Favorites filter
      if (templateFilter.favoritesOnly && !template.is_favorite) {
        return false;
      }

      // Search filter
      if (templateFilter.search) {
        const searchLower = templateFilter.search.toLowerCase();
        return (
          template.name.toLowerCase().includes(searchLower) ||
          template.description.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  },

  toggleFavorite: (id) =>
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, is_favorite: !t.is_favorite } : t
      ) as Template[],
      userTemplates: state.userTemplates.map((t) =>
        t.id === id ? { ...t, is_favorite: !t.is_favorite } : t
      ) as Template[],
    })),
}));
