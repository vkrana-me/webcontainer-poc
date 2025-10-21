import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  Tutorial, 
  Lesson, 
  UserProgress, 
  PlaygroundState, 
  WebContainerState,
  EditorState 
} from '../types';

interface TutorialStore {
  tutorials: Tutorial[];
  currentTutorial: Tutorial | null;
  currentLesson: Lesson | null;
  setTutorials: (tutorials: Tutorial[]) => void;
  setCurrentTutorial: (tutorial: Tutorial | null) => void;
  setCurrentLesson: (lesson: Lesson | null) => void;
  getTutorialById: (id: string) => Tutorial | undefined;
  getLessonById: (tutorialId: string, lessonId: string) => Lesson | undefined;
}

interface ProgressStore extends UserProgress {
  completeLesson: (lessonId: string) => void;
  startTutorial: (tutorialId: string) => void;
  completeTutorial: (tutorialId: string) => void;
  setCurrentLesson: (lessonId: string) => void;
  addTimeSpent: (lessonId: string, minutes: number) => void;
  resetProgress: () => void;
}

interface PlaygroundStore extends PlaygroundState {
  setWebContainerStatus: (status: WebContainerState['status']) => void;
  setWebContainerError: (error: string | null) => void;
  setWebContainerInstance: (instance: any) => void;
  addProcess: (process: any) => void;
  removeProcess: (processId: string) => void;
  setUrl: (port: number, url: string) => void;
  
  setActiveFile: (file: string | null) => void;
  updateFileContent: (path: string, content: string) => void;
  setEditorTheme: (theme: 'light' | 'dark') => void;
  setEditorFontSize: (size: number) => void;
  setEditorWordWrap: (wrap: boolean) => void;
  
  toggleTerminal: () => void;
  addTerminalOutput: (output: string) => void;
  clearTerminalHistory: () => void;
  
  togglePreview: () => void;
  setPreviewUrl: (url: string | null) => void;
  refreshPreview: () => void;
  
  toggleFileExplorer: () => void;
  toggleFolder: (path: string) => void;
  
  resetPlayground: () => void;
}

export const useTutorialStore = create<TutorialStore>((set, get) => ({
  tutorials: [],
  currentTutorial: null,
  currentLesson: null,
  
  setTutorials: (tutorials) => set({ tutorials }),
  setCurrentTutorial: (tutorial) => set({ currentTutorial: tutorial }),
  setCurrentLesson: (lesson) => set({ currentLesson: lesson }),
  
  getTutorialById: (id) => {
    return get().tutorials.find(tutorial => tutorial.id === id);
  },
  
  getLessonById: (tutorialId, lessonId) => {
    const tutorial = get().getTutorialById(tutorialId);
    return tutorial?.lessons.find(lesson => lesson.id === lessonId);
  },
}));

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      completedLessons: [],
      currentLesson: undefined,
      startedTutorials: [],
      completedTutorials: [],
      timeSpent: {},
      
      completeLesson: (lessonId) => {
        const { completedLessons } = get();
        if (!completedLessons.includes(lessonId)) {
          set({ completedLessons: [...completedLessons, lessonId] });
        }
      },
      
      startTutorial: (tutorialId) => {
        const { startedTutorials } = get();
        if (!startedTutorials.includes(tutorialId)) {
          set({ startedTutorials: [...startedTutorials, tutorialId] });
        }
      },
      
      completeTutorial: (tutorialId) => {
        const { completedTutorials } = get();
        if (!completedTutorials.includes(tutorialId)) {
          set({ completedTutorials: [...completedTutorials, tutorialId] });
        }
      },
      
      setCurrentLesson: (lessonId) => {
        set({ currentLesson: lessonId });
      },
      
      addTimeSpent: (lessonId, minutes) => {
        const { timeSpent } = get();
        set({
          timeSpent: {
            ...timeSpent,
            [lessonId]: (timeSpent[lessonId] || 0) + minutes
          }
        });
      },
      
      resetProgress: () => {
        set({
          completedLessons: [],
          currentLesson: undefined,
          startedTutorials: [],
          completedTutorials: [],
          timeSpent: {},
        });
      },
    }),
    {
      name: 'react-learn-progress',
    }
  )
);

export const usePlaygroundStore = create<PlaygroundStore>((set, get) => ({
  webContainer: {
    instance: null,
    status: 'idle',
    error: null,
    processes: [],
    urls: {},
  },
  
  editor: {
    files: {},
    activeFile: null,
    theme: 'light',
    fontSize: 14,
    wordWrap: true,
  },
  
  terminal: {
    visible: false,
    history: [],
  },
  
  preview: {
    visible: true,
    url: null,
    refreshKey: 0,
  },
  
  fileExplorer: {
    visible: true,
    expandedFolders: [],
  },
  
  // WebContainer actions
  setWebContainerStatus: (status) => {
    set((state) => ({
      webContainer: { ...state.webContainer, status }
    }));
  },
  
  setWebContainerError: (error) => {
    set((state) => ({
      webContainer: { ...state.webContainer, error }
    }));
  },
  
  setWebContainerInstance: (instance) => {
    set((state) => ({
      webContainer: { ...state.webContainer, instance }
    }));
  },
  
  addProcess: (process) => {
    set((state) => ({
      webContainer: {
        ...state.webContainer,
        processes: [...state.webContainer.processes, process]
      }
    }));
  },
  
  removeProcess: (processId) => {
    set((state) => ({
      webContainer: {
        ...state.webContainer,
        processes: state.webContainer.processes.filter(p => p.id !== processId)
      }
    }));
  },
  
  setUrl: (port, url) => {
    set((state) => ({
      webContainer: {
        ...state.webContainer,
        urls: { ...state.webContainer.urls, [port]: url }
      }
    }));
  },
  
  // Editor actions
  setActiveFile: (file) => {
    set((state) => ({
      editor: { ...state.editor, activeFile: file }
    }));
  },
  
  updateFileContent: (path, content) => {
    set((state) => ({
      editor: {
        ...state.editor,
        files: { ...state.editor.files, [path]: content }
      }
    }));
  },
  
  setEditorTheme: (theme) => {
    set((state) => ({
      editor: { ...state.editor, theme }
    }));
  },
  
  setEditorFontSize: (fontSize) => {
    set((state) => ({
      editor: { ...state.editor, fontSize }
    }));
  },
  
  setEditorWordWrap: (wordWrap) => {
    set((state) => ({
      editor: { ...state.editor, wordWrap }
    }));
  },
  
  // Terminal actions
  toggleTerminal: () => {
    set((state) => ({
      terminal: { ...state.terminal, visible: !state.terminal.visible }
    }));
  },
  
  addTerminalOutput: (output) => {
    set((state) => ({
      terminal: {
        ...state.terminal,
        history: [...state.terminal.history, output]
      }
    }));
  },
  
  clearTerminalHistory: () => {
    set((state) => ({
      terminal: { ...state.terminal, history: [] }
    }));
  },
  
  // Preview actions
  togglePreview: () => {
    set((state) => ({
      preview: { ...state.preview, visible: !state.preview.visible }
    }));
  },
  
  setPreviewUrl: (url) => {
    set((state) => ({
      preview: { ...state.preview, url }
    }));
  },
  
  refreshPreview: () => {
    set((state) => ({
      preview: { ...state.preview, refreshKey: state.preview.refreshKey + 1 }
    }));
  },
  
  // File Explorer actions
  toggleFileExplorer: () => {
    set((state) => ({
      fileExplorer: { ...state.fileExplorer, visible: !state.fileExplorer.visible }
    }));
  },
  
  toggleFolder: (path) => {
    set((state) => {
      const { expandedFolders } = state.fileExplorer;
      const isExpanded = expandedFolders.includes(path);
      
      return {
        fileExplorer: {
          ...state.fileExplorer,
          expandedFolders: isExpanded
            ? expandedFolders.filter(p => p !== path)
            : [...expandedFolders, path]
        }
      };
    });
  },
  
  resetPlayground: () => {
    set({
      webContainer: {
        instance: null,
        status: 'idle',
        error: null,
        processes: [],
        urls: {},
      },
      editor: {
        files: {},
        activeFile: null,
        theme: 'light',
        fontSize: 14,
        wordWrap: true,
      },
      terminal: {
        visible: false,
        history: [],
      },
      preview: {
        visible: true,
        url: null,
        refreshKey: 0,
      },
      fileExplorer: {
        visible: true,
        expandedFolders: [],
      },
    });
  },
}));
