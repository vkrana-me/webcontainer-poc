import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react';
import { usePlaygroundStore } from '../../store';
import { useWebContainer } from '../../hooks/useWebContainer';
import { cn } from '../../lib/utils';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
}

interface FileExplorerProps {
  className?: string;
}

export function FileExplorer({ className }: FileExplorerProps) {
  const {
    fileExplorer,
    editor,
    setActiveFile,
    updateFileContent,
    toggleFolder,
  } = usePlaygroundStore();

  const { readFile, webContainer } = useWebContainer();
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(false);

  // Build file tree from WebContainer file system
  const buildFileTree = useCallback(async () => {
    if (!webContainer.instance) return;

    setLoading(true);
    try {
      // This is a simplified version - in a real implementation,
      // you'd recursively read the file system
      const commonFiles = [
        { name: 'package.json', path: 'package.json', type: 'file' as const },
        { name: 'index.html', path: 'index.html', type: 'file' as const },
        { name: 'vite.config.ts', path: 'vite.config.ts', type: 'file' as const },
        {
          name: 'src',
          path: 'src',
          type: 'directory' as const,
          children: [
            { name: 'App.tsx', path: 'src/App.tsx', type: 'file' as const },
            { name: 'main.tsx', path: 'src/main.tsx', type: 'file' as const },
            { name: 'index.css', path: 'src/index.css', type: 'file' as const },
          ],
        },
        {
          name: 'public',
          path: 'public',
          type: 'directory' as const,
          children: [
            { name: 'vite.svg', path: 'public/vite.svg', type: 'file' as const },
          ],
        },
      ];

      setFileTree(commonFiles);
    } catch (error) {
      console.error('Failed to build file tree:', error);
    } finally {
      setLoading(false);
    }
  }, [webContainer.instance]);

  // Load file tree when WebContainer is ready
  useEffect(() => {
    if (webContainer.status === 'ready') {
      buildFileTree();
    }
  }, [webContainer.status, buildFileTree]);

  const handleFileClick = useCallback(async (filePath: string) => {
    try {
      // If file is already loaded, just switch to it
      if (editor.files[filePath]) {
        setActiveFile(filePath);
        return;
      }

      // Load file content from WebContainer
      const content = await readFile(filePath);
      updateFileContent(filePath, content);
      setActiveFile(filePath);
    } catch (error) {
      console.error('Failed to load file:', error);
      // Create empty file if it doesn't exist
      updateFileContent(filePath, '');
      setActiveFile(filePath);
    }
  }, [editor.files, setActiveFile, readFile, updateFileContent]);

  const handleFolderClick = useCallback((folderPath: string) => {
    toggleFolder(folderPath);
  }, [toggleFolder]);

  const renderFileNode = useCallback((node: FileNode, depth = 0) => {
    const isExpanded = fileExplorer.expandedFolders.includes(node.path);
    const isActive = editor.activeFile === node.path;

    if (node.type === 'directory') {
      return (
        <div key={node.path}>
          <div
            className={cn(
              'flex items-center px-2 py-1 hover:bg-accent cursor-pointer text-sm',
              'transition-colors duration-150'
            )}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={() => handleFolderClick(node.path)}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 mr-1 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 mr-1 text-muted-foreground" />
            )}
            {isExpanded ? (
              <FolderOpen className="w-4 h-4 mr-2 text-blue-500" />
            ) : (
              <Folder className="w-4 h-4 mr-2 text-blue-500" />
            )}
            <span>{node.name}</span>
          </div>
          {isExpanded && node.children && (
            <div>
              {node.children.map((child) => renderFileNode(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        key={node.path}
        className={cn(
          'flex items-center px-2 py-1 hover:bg-accent cursor-pointer text-sm',
          'transition-colors duration-150',
          isActive && 'bg-accent text-accent-foreground font-medium'
        )}
        style={{ paddingLeft: `${depth * 12 + 24}px` }}
        onClick={() => handleFileClick(node.path)}
      >
        <File className="w-4 h-4 mr-2 text-muted-foreground" />
        <span>{node.name}</span>
      </div>
    );
  }, [fileExplorer.expandedFolders, editor.activeFile, handleFolderClick, handleFileClick]);

  if (!fileExplorer.visible) {
    return null;
  }

  return (
    <div className={cn('h-full bg-background border-r', className)}>
      <div className="p-3 border-b bg-muted/50">
        <h3 className="text-sm font-semibold">Explorer</h3>
      </div>
      
      <div className="overflow-auto h-full">
        {loading ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            Loading files...
          </div>
        ) : fileTree.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No files found
          </div>
        ) : (
          <div className="py-2">
            {fileTree.map((node) => renderFileNode(node))}
          </div>
        )}
      </div>
    </div>
  );
}
