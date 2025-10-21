import { WebContainer } from '@webcontainer/api';
import type { FileSystemTree, TutorialTemplate } from '../types';

export class WebContainerService {
  private instance: WebContainer | null = null;
  private bootPromise: Promise<WebContainer> | null = null;

  async boot(): Promise<WebContainer> {
    // If we already have an instance, return it
    if (this.instance) {
      return this.instance;
    }

    // If we're already booting, return the existing promise
    if (this.bootPromise) {
      return this.bootPromise;
    }

    // Check if Cross-Origin Isolation is enabled
    if (!crossOriginIsolated) {
      throw new Error(
        'WebContainer requires Cross-Origin Isolation. Please ensure the page is served with the required headers:\n' +
        '- Cross-Origin-Embedder-Policy: require-corp\n' +
        '- Cross-Origin-Opener-Policy: same-origin'
      );
    }

    // Create a new boot promise
    this.bootPromise = this.performBoot();
    
    try {
      this.instance = await this.bootPromise;
      return this.instance;
    } catch (error) {
      // Reset the promise on error so we can try again
      this.bootPromise = null;
      throw error;
    }
  }

  private async performBoot(): Promise<WebContainer> {
    try {
      const instance = await WebContainer.boot();
      return instance;
    } catch (error) {
      console.error('Failed to boot WebContainer:', error);
      if (error instanceof Error && error.message.includes('SharedArrayBuffer')) {
        throw new Error(
          'WebContainer failed to initialize due to SharedArrayBuffer restrictions. ' +
          'This usually means Cross-Origin Isolation is not properly configured.'
        );
      }
      if (error instanceof Error && error.message.includes('single WebContainer instance')) {
        throw new Error(
          'A WebContainer instance is already running. Please refresh the page to restart.'
        );
      }
      throw new Error('Failed to initialize WebContainer: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async mountFiles(files: FileSystemTree): Promise<void> {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.instance.mount(files as any);
    } catch (error) {
      console.error('Failed to mount files:', error);
      throw new Error('Failed to mount files to WebContainer');
    }
  }

  async writeFile(path: string, contents: string): Promise<void> {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.instance.fs.writeFile(path, contents);
    } catch (error) {
      console.error('Failed to write file:', error);
      throw new Error(`Failed to write file: ${path}`);
    }
  }

  async readFile(path: string): Promise<string> {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      const contents = await this.instance.fs.readFile(path, 'utf-8');
      return contents;
    } catch (error) {
      console.error('Failed to read file:', error);
      throw new Error(`Failed to read file: ${path}`);
    }
  }

  async installDependencies(): Promise<void> {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      console.log('Starting npm install...');
      const installProcess = await this.instance.spawn('npm', ['install']);
      
      // Listen to the output for debugging
      installProcess.output.pipeTo(new WritableStream({
        write(data) {
          console.log('npm install output:', data);
        }
      }));

      const exitCode = await installProcess.exit;
      console.log('npm install exit code:', exitCode);
      
      if (exitCode !== 0) {
        // Try with legacy peer deps if regular install fails
        console.log('Retrying with --legacy-peer-deps...');
        const retryProcess = await this.instance.spawn('npm', ['install', '--legacy-peer-deps']);
        
        retryProcess.output.pipeTo(new WritableStream({
          write(data) {
            console.log('npm install (retry) output:', data);
          }
        }));

        const retryExitCode = await retryProcess.exit;
        console.log('npm install (retry) exit code:', retryExitCode);
        
        if (retryExitCode !== 0) {
          throw new Error(`npm install failed with exit code ${retryExitCode}`);
        }
      }
    } catch (error) {
      console.error('Failed to install dependencies:', error);
      throw new Error('Failed to install dependencies: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async runScript(script: string): Promise<void> {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.instance.spawn('npm', ['run', script]);
    } catch (error) {
      console.error('Failed to run script:', error);
      throw new Error(`Failed to run script: ${script}`);
    }
  }

  async loadTemplate(template: TutorialTemplate): Promise<void> {
    if (!this.instance) {
      await this.boot();
    }

    try {
      // Mount template files
      await this.mountFiles(template.files);

      // Install dependencies if package.json exists
      try {
        const packageJson = await this.readFile('package.json');
        console.log('Found package.json, installing dependencies...');
        
        // Parse package.json to check if it has dependencies
        const pkg = JSON.parse(packageJson);
        if (pkg.dependencies || pkg.devDependencies) {
          await this.installDependencies();
        } else {
          console.log('No dependencies found in package.json, skipping install');
        }
      } catch (error) {
        console.warn('Failed to install dependencies, continuing without them:', error);
        // Don't throw here - continue without dependencies
      }
    } catch (error) {
      console.error('Failed to load template:', error);
      throw new Error('Failed to load tutorial template');
    }
  }

  async startDevServer(): Promise<string> {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      console.log('Starting development server...');
      
      // Start the dev server process
      const devProcess = await this.instance.spawn('npm', ['run', 'dev']);
      
      // Listen to the output to detect when server is ready
      let serverReady = false;
      let serverUrl = 'http://localhost:5173';
      
      const outputReader = devProcess.output.getReader();
      
      // Read output for a limited time to detect server startup
      const timeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Server startup timeout')), 10000)
      );
      
      const readOutput = async () => {
        try {
          while (!serverReady) {
            const { value, done } = await outputReader.read();
            if (done) break;
            
            const output = value;
            console.log('Dev server output:', output);
            
            // Look for Vite server ready indicators
            if (output.includes('Local:') || output.includes('localhost:')) {
              const match = output.match(/localhost:(\d+)/);
              if (match) {
                const port = match[1];
                serverUrl = `http://localhost:${port}`;
                console.log('Dev server ready at:', serverUrl);
                serverReady = true;
                break;
              }
            }
            
            // Also check for common Vite ready messages
            if (output.includes('ready in') || output.includes('server started')) {
              console.log('Dev server appears to be ready');
              serverReady = true;
              break;
            }
          }
        } catch (error) {
          console.warn('Error reading dev server output:', error);
        }
      };
      
      // Race between output reading and timeout
      await Promise.race([readOutput(), timeout]);
      
      // If we didn't detect the server, wait a bit more and assume it's ready
      if (!serverReady) {
        console.log('Server ready detection timed out, assuming server is running...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      // Get the actual WebContainer URL for the port
      const actualUrl = await this.getWebContainerUrl(5173);
      console.log('Final server URL:', actualUrl || serverUrl);
      return actualUrl || serverUrl;
    } catch (error) {
      console.error('Failed to start dev server:', error);
      throw new Error('Failed to start development server: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  async getWebContainerUrl(port: number): Promise<string | null> {
    if (!this.instance) {
      return null;
    }

    try {
      // Wait for the server to be ready and then try to get the URL
      // In WebContainer, we need to wait for the port to be available
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For now, return localhost URL - WebContainer should proxy it properly
      return `http://localhost:${port}`;
    } catch (error) {
      console.warn('Failed to get WebContainer URL:', error);
      return `http://localhost:${port}`;
    }
  }

  async teardown(): Promise<void> {
    if (this.instance) {
      try {
        await this.instance.teardown();
      } catch (error) {
        console.error('Failed to teardown WebContainer:', error);
      }
    }
    
    // Reset both instance and boot promise
    this.instance = null;
    this.bootPromise = null;
  }

  isReady(): boolean {
    return this.instance !== null;
  }
}

// Singleton instance
export const webContainerService = new WebContainerService();
