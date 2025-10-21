export interface Tutorial {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
  tags: string[];
  lessons: Lesson[];
  prerequisites?: string[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string; // Markdown content
  template: TutorialTemplate;
  objectives: string[];
  hints?: string[];
  solution?: FileSystemTree;
  nextLesson?: string;
  prevLesson?: string;
}

export interface TutorialTemplate {
  id: string;
  name: string;
  description: string;
  features: {
    terminal: boolean;
    preview: boolean;
    fileExplorer: boolean;
    multipleFiles: boolean;
  };
  files: FileSystemTree;
  dependencies: Record<string, string>;
  scripts: Record<string, string>;
  ports: number[];
  environment?: Record<string, string>;
}

export interface FileSystemTree {
  [name: string]: {
    file?: {
      contents: string;
    };
    directory?: FileSystemTree;
  };
}

export interface WebContainerState {
  instance: any | null;
  status: 'idle' | 'booting' | 'ready' | 'error';
  error: string | null;
  processes: ProcessInfo[];
  urls: Record<number, string>;
}

export interface ProcessInfo {
  id: string;
  command: string;
  args: string[];
  status: 'running' | 'exited';
  exitCode?: number;
}

export interface UserProgress {
  completedLessons: string[];
  currentLesson?: string;
  startedTutorials: string[];
  completedTutorials: string[];
  timeSpent: Record<string, number>; // lessonId -> minutes
}

export interface EditorState {
  files: Record<string, string>;
  activeFile: string | null;
  theme: 'light' | 'dark';
  fontSize: number;
  wordWrap: boolean;
}

export interface PlaygroundState {
  webContainer: WebContainerState;
  editor: EditorState;
  terminal: {
    visible: boolean;
    history: string[];
  };
  preview: {
    visible: boolean;
    url: string | null;
    refreshKey: number;
  };
  fileExplorer: {
    visible: boolean;
    expandedFolders: string[];
  };
}
