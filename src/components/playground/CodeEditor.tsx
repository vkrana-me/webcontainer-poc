import React, { useCallback, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { usePlaygroundStore } from '../../store';
import { useWebContainer } from '../../hooks/useWebContainer';
import { getLanguageFromExtension, getFileExtension, debounce } from '../../lib/utils';

interface CodeEditorProps {
  className?: string;
}

export function CodeEditor({ className }: CodeEditorProps) {
  const {
    editor,
    setActiveFile,
    updateFileContent,
    setEditorTheme,
    setEditorFontSize,
    setEditorWordWrap,
  } = usePlaygroundStore();

  const { writeFile } = useWebContainer();
  const editorRef = useRef<any>(null);

  // Debounced file save function
  const debouncedSave = useCallback(
    debounce(async (path: string, content: string) => {
      try {
        await writeFile(path, content);
      } catch (error) {
        console.error('Failed to save file:', error);
      }
    }, 500),
    [writeFile]
  );

  const handleEditorDidMount = useCallback((editor: any, monaco: any) => {
    editorRef.current = editor;

    // Configure editor
    editor.updateOptions({
      fontSize: editor.fontSize,
      wordWrap: editor.wordWrap ? 'on' : 'off',
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      insertSpaces: true,
    });

    // Set up keybindings
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (editor.activeFile) {
        const content = editor.getValue();
        writeFile(editor.activeFile, content);
      }
    });
  }, [editor.fontSize, editor.wordWrap, writeFile]);

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (!value || !editor.activeFile) return;

    updateFileContent(editor.activeFile, value);
    debouncedSave(editor.activeFile, value);
  }, [editor.activeFile, updateFileContent, debouncedSave]);

  const currentFileContent = editor.activeFile ? editor.files[editor.activeFile] || '' : '';
  const currentLanguage = editor.activeFile 
    ? getLanguageFromExtension(getFileExtension(editor.activeFile))
    : 'javascript';

  // Update editor options when store changes
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        fontSize: editor.fontSize,
        wordWrap: editor.wordWrap ? 'on' : 'off',
      });
    }
  }, [editor.fontSize, editor.wordWrap]);

  if (!editor.activeFile) {
    return (
      <div className={`flex items-center justify-center h-full bg-muted/50 ${className}`}>
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">No file selected</p>
          <p className="text-sm">Select a file from the explorer to start editing</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full ${className}`}>
      <div className="h-full border rounded-md overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">{editor.activeFile}</span>
            <span className="text-xs text-muted-foreground">({currentLanguage})</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setEditorTheme(editor.theme === 'light' ? 'dark' : 'light')}
              className="text-xs px-2 py-1 rounded bg-background hover:bg-accent"
            >
              {editor.theme === 'light' ? '🌙' : '☀️'}
            </button>
            <select
              value={editor.fontSize}
              onChange={(e) => setEditorFontSize(Number(e.target.value))}
              className="text-xs px-2 py-1 rounded bg-background border"
            >
              <option value={12}>12px</option>
              <option value={14}>14px</option>
              <option value={16}>16px</option>
              <option value={18}>18px</option>
            </select>
            <button
              onClick={() => setEditorWordWrap(!editor.wordWrap)}
              className={`text-xs px-2 py-1 rounded ${
                editor.wordWrap ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-accent'
              }`}
            >
              Wrap
            </button>
          </div>
        </div>
        
        <Editor
          height="calc(100% - 45px)"
          language={currentLanguage}
          value={currentFileContent}
          theme={editor.theme === 'dark' ? 'vs-dark' : 'light'}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize: editor.fontSize,
            wordWrap: editor.wordWrap ? 'on' : 'off',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            lineNumbers: 'on',
            renderWhitespace: 'selection',
            bracketPairColorization: { enabled: true },
            suggest: {
              showKeywords: true,
              showSnippets: true,
            },
          }}
        />
      </div>
    </div>
  );
}
