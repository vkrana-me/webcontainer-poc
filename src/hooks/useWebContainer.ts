import { useCallback, useEffect } from 'react';
import { usePlaygroundStore } from '../store';
import { webContainerService } from '../services/webcontainer';
import type { TutorialTemplate } from '../types';

export function useWebContainer() {
  const {
    webContainer,
    setWebContainerStatus,
    setWebContainerError,
    setWebContainerInstance,
    removeProcess,
    setUrl,
    setPreviewUrl,
  } = usePlaygroundStore();

  const bootContainer = useCallback(async () => {
    // Prevent multiple boot attempts
    if (webContainer.status === 'booting' || webContainer.status === 'ready') {
      return;
    }

    try {
      setWebContainerStatus('booting');
      setWebContainerError(null);

      const instance = await webContainerService.boot();
      setWebContainerInstance(instance);
      setWebContainerStatus('ready');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setWebContainerError(errorMessage);
      setWebContainerStatus('error');
    }
  }, [webContainer.status, setWebContainerStatus, setWebContainerError, setWebContainerInstance]);

  const loadTemplate = useCallback(async (template: TutorialTemplate) => {
    try {
      setWebContainerStatus('booting');
      setWebContainerError(null);

      await webContainerService.loadTemplate(template);
      
      // Start dev server if configured
      if (template.ports.length > 0) {
        try {
          console.log('Starting dev server for template with ports:', template.ports);
          const url = await webContainerService.startDevServer();
          console.log('Dev server started, setting preview URL to:', url);
          setPreviewUrl(url);
          setUrl(template.ports[0], url);
        } catch (error) {
          console.error('Failed to start dev server:', error);
          setWebContainerError('Failed to start development server: ' + (error instanceof Error ? error.message : 'Unknown error'));
        }
      }

      setWebContainerStatus('ready');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load template';
      setWebContainerError(errorMessage);
      setWebContainerStatus('error');
    }
  }, [setWebContainerStatus, setWebContainerError, setPreviewUrl, setUrl]);

  const writeFile = useCallback(async (path: string, contents: string) => {
    try {
      await webContainerService.writeFile(path, contents);
    } catch (error) {
      console.error('Failed to write file:', error);
      throw error;
    }
  }, []);

  const readFile = useCallback(async (path: string): Promise<string> => {
    try {
      return await webContainerService.readFile(path);
    } catch (error) {
      console.error('Failed to read file:', error);
      throw error;
    }
  }, []);

  const runScript = useCallback(async (script: string) => {
    try {
      await webContainerService.runScript(script);
    } catch (error) {
      console.error('Failed to run script:', error);
      throw error;
    }
  }, []);

  const killProcess = useCallback(async (processId: string) => {
    // Simplified - just remove from store
    removeProcess(processId);
  }, [removeProcess]);

  const getUrl = useCallback(async (port: number): Promise<string> => {
    try {
      const url = `http://localhost:${port}`;
      setUrl(port, url);
      return url;
    } catch (error) {
      console.error('Failed to get URL:', error);
      throw error;
    }
  }, [setUrl]);

  const teardown = useCallback(async () => {
    try {
      await webContainerService.teardown();
      setWebContainerInstance(null);
      setWebContainerStatus('idle');
      setWebContainerError(null);
      setPreviewUrl(null);
    } catch (error) {
      console.error('Failed to teardown WebContainer:', error);
    }
  }, [setWebContainerInstance, setWebContainerStatus, setWebContainerError, setPreviewUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (webContainer.instance) {
        teardown();
      }
    };
  }, []);

  return {
    webContainer,
    bootContainer,
    loadTemplate,
    writeFile,
    readFile,
    runScript,
    killProcess,
    getUrl,
    teardown,
    isReady: webContainer.status === 'ready',
    isLoading: webContainer.status === 'booting',
    error: webContainer.error,
  };
}
