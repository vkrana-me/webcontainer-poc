import React, { useEffect, useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Play, Square, Settings, FolderOpen, Terminal as TerminalIcon } from 'lucide-react';
import { CodeEditor } from './CodeEditor';
import { FileExplorer } from './FileExplorer';
import { Preview } from './Preview';
import { Terminal } from './Terminal';
import { CrossOriginTest } from '../debug/CrossOriginTest';
import { Button } from '../ui/Button';
import { usePlaygroundStore } from '../../store';
import { useWebContainer } from '../../hooks/useWebContainer';
import type { TutorialTemplate } from '../../types';
import { cn } from '../../lib/utils';

interface PlaygroundProps {
  template?: TutorialTemplate;
  className?: string;
}

export function Playground({ template, className }: PlaygroundProps) {
  const {
    fileExplorer,
    terminal,
    preview,
    webContainer,
    toggleFileExplorer,
    toggleTerminal,
    togglePreview,
  } = usePlaygroundStore();

  const {
    loadTemplate,
    bootContainer,
    runScript,
    isReady,
    isLoading,
    error,
  } = useWebContainer();

  const [isStarting, setIsStarting] = useState(false);

  // Load template when provided
  useEffect(() => {
    if (template && !webContainer.instance) {
      handleStart();
    }
  }, [template]);

  const handleStart = async () => {
    if (isStarting || isReady) return;

    setIsStarting(true);
    try {
      if (template) {
        await loadTemplate(template);
      } else {
        await bootContainer();
      }
    } catch (error) {
      console.error('Failed to start playground:', error);
    } finally {
      setIsStarting(false);
    }
  };

  const handleRunDev = async () => {
    try {
      await runScript('dev');
    } catch (error) {
      console.error('Failed to run dev script:', error);
    }
  };

  const showFileExplorer = fileExplorer.visible;
  const showTerminal = terminal.visible;
  const showPreview = preview.visible;

  return (
    <div className={cn('h-full flex flex-col bg-background', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/50">
        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-semibold">Playground</h2>
          {webContainer.status === 'ready' && (
            <div className="flex items-center space-x-1 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Ready</span>
            </div>
          )}
          {webContainer.status === 'booting' && (
            <div className="flex items-center space-x-1 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
              <span>Starting...</span>
            </div>
          )}
          {error && (
            <div className="flex items-center space-x-1 text-sm text-destructive">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              <span>Error</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {/* Control Buttons */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleStart}
            disabled={isStarting || isLoading || isReady}
          >
            <Play className="w-4 h-4 mr-2" />
            {isStarting || isLoading ? 'Starting...' : isReady ? 'Running' : 'Start'}
          </Button>

          {isReady && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRunDev}
            >
              <Play className="w-4 h-4 mr-2" />
              Run Dev
            </Button>
          )}

          {/* View Toggle Buttons */}
          <div className="flex items-center space-x-1 border-l pl-2 ml-2">
            <Button
              variant={showFileExplorer ? "default" : "ghost"}
              size="sm"
              onClick={toggleFileExplorer}
              className="h-8 w-8 p-0"
            >
              <FolderOpen className="w-4 h-4" />
            </Button>
            <Button
              variant={showTerminal ? "default" : "ghost"}
              size="sm"
              onClick={toggleTerminal}
              className="h-8 w-8 p-0"
            >
              <TerminalIcon className="w-4 h-4" />
            </Button>
            <Button
              variant={showPreview ? "default" : "ghost"}
              size="sm"
              onClick={togglePreview}
              className="h-8 w-8 p-0"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {!isReady && !isLoading && !error && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Play className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Ready to Start</h3>
              <p className="text-muted-foreground mb-4">
                Click the Start button to initialize the playground
              </p>
              <Button onClick={handleStart} disabled={isStarting}>
                <Play className="w-4 h-4 mr-2" />
                Start Playground
              </Button>
            </div>
          </div>
        )}

        {(isLoading || isStarting) && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Starting Playground</h3>
              <p className="text-muted-foreground">
                Initializing WebContainer and loading files...
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="h-full flex items-center justify-center p-6">
            <div className="text-center max-w-2xl space-y-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
                <Square className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Failed to Start</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              
              <CrossOriginTest />
              
              <Button onClick={handleStart} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        )}

        {isReady && (
          <PanelGroup direction="horizontal" className="h-full">
            {/* File Explorer */}
            {showFileExplorer && (
              <>
                <Panel defaultSize={20} minSize={15} maxSize={30}>
                  <FileExplorer />
                </Panel>
                <PanelResizeHandle className="w-1 bg-border hover:bg-border/80 transition-colors" />
              </>
            )}

            {/* Editor and Terminal */}
            <Panel defaultSize={showPreview ? 50 : 80} minSize={30}>
              <PanelGroup direction="vertical" className="h-full">
                <Panel defaultSize={showTerminal ? 70 : 100} minSize={40}>
                  <CodeEditor />
                </Panel>
                
                {showTerminal && (
                  <>
                    <PanelResizeHandle className="h-1 bg-border hover:bg-border/80 transition-colors" />
                    <Panel defaultSize={30} minSize={20} maxSize={50}>
                      <Terminal />
                    </Panel>
                  </>
                )}
              </PanelGroup>
            </Panel>

            {/* Preview */}
            {showPreview && (
              <>
                <PanelResizeHandle className="w-1 bg-border hover:bg-border/80 transition-colors" />
                <Panel defaultSize={30} minSize={25} maxSize={50}>
                  <Preview />
                </Panel>
              </>
            )}
          </PanelGroup>
        )}
      </div>
    </div>
  );
}
