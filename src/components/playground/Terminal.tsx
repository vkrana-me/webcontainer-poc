import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon, X, Minimize2, Maximize2 } from 'lucide-react';
import { usePlaygroundStore } from '../../store';
import { useWebContainer } from '../../hooks/useWebContainer';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface TerminalProps {
  className?: string;
}

export function Terminal({ className }: TerminalProps) {
  const {
    terminal,
    webContainer,
    toggleTerminal,
    addTerminalOutput,
    clearTerminalHistory,
  } = usePlaygroundStore();

  const { runScript } = useWebContainer();
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMinimized, setIsMinimized] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new output is added
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminal.history]);

  // Focus input when terminal becomes visible
  useEffect(() => {
    if (terminal.visible && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [terminal.visible, isMinimized]);

  const executeCommand = useCallback(async (command: string) => {
    if (!command.trim()) return;

    const trimmedCommand = command.trim();
    addTerminalOutput(`$ ${trimmedCommand}`);

    // Add to command history
    setCommandHistory(prev => [...prev, trimmedCommand]);
    setHistoryIndex(-1);

    try {
      // Handle built-in commands
      if (trimmedCommand === 'clear') {
        clearTerminalHistory();
        return;
      }

      if (trimmedCommand === 'help') {
        addTerminalOutput('Available commands:');
        addTerminalOutput('  npm run <script> - Run npm script');
        addTerminalOutput('  clear - Clear terminal');
        addTerminalOutput('  help - Show this help');
        return;
      }

      // Handle npm commands
      if (trimmedCommand.startsWith('npm ')) {
        const args = trimmedCommand.split(' ').slice(1);
        if (args[0] === 'run' && args[1]) {
          try {
            await runScript(args[1], args.slice(2));
            addTerminalOutput(`Started: ${args[1]}`);
          } catch (error) {
            addTerminalOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        } else {
          addTerminalOutput('Error: Only "npm run <script>" commands are supported');
        }
        return;
      }

      // For other commands, show a helpful message
      addTerminalOutput(`Command not found: ${trimmedCommand}`);
      addTerminalOutput('Type "help" for available commands');
    } catch (error) {
      addTerminalOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [addTerminalOutput, clearTerminalHistory, runScript]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 
          ? commandHistory.length - 1 
          : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    }
  }, [input, commandHistory, historyIndex, executeCommand]);

  const handleTerminalClick = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  if (!terminal.visible) {
    return null;
  }

  return (
    <div className={cn(
      'bg-black text-green-400 font-mono text-sm flex flex-col',
      isMinimized ? 'h-10' : 'h-64',
      'transition-all duration-200',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <TerminalIcon className="w-4 h-4" />
          <span className="text-xs font-medium text-gray-300">Terminal</span>
          {webContainer.status === 'ready' && (
            <div className="w-2 h-2 bg-green-500 rounded-full" />
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMinimized(!isMinimized)}
            className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearTerminalHistory}
            className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <span className="text-xs">⌫</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTerminal}
            className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Terminal Content */}
      {!isMinimized && (
        <>
          <div
            ref={terminalRef}
            className="flex-1 p-3 overflow-auto cursor-text"
            onClick={handleTerminalClick}
          >
            {terminal.history.length === 0 ? (
              <div className="text-gray-500">
                <p>React Learn Platform Terminal</p>
                <p>Type "help" for available commands</p>
                <br />
              </div>
            ) : (
              terminal.history.map((line, index) => (
                <div key={index} className="whitespace-pre-wrap break-words">
                  {line}
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="flex items-center px-3 py-2 border-t border-gray-700">
            <span className="text-green-400 mr-2">$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-green-400 outline-none font-mono"
              placeholder="Type a command..."
              disabled={webContainer.status !== 'ready'}
            />
          </div>
        </>
      )}
    </div>
  );
}
