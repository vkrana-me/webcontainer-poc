import { Button } from '../ui/Button';

export function CrossOriginTest() {
  const checkCrossOriginIsolation = () => {
    const isIsolated = crossOriginIsolated;
    const hasSharedArrayBuffer = typeof SharedArrayBuffer !== 'undefined';
    
    return {
      crossOriginIsolated: isIsolated,
      sharedArrayBufferAvailable: hasSharedArrayBuffer,
      userAgent: navigator.userAgent,
      headers: {
        'Cross-Origin-Embedder-Policy': 'require-corp (should be set)',
        'Cross-Origin-Opener-Policy': 'same-origin (should be set)'
      }
    };
  };

  const testResults = checkCrossOriginIsolation();

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="p-4 bg-card rounded-lg border">
      <h3 className="text-lg font-semibold mb-4">Cross-Origin Isolation Test</h3>
      
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <span className={`w-3 h-3 rounded-full ${testResults.crossOriginIsolated ? 'bg-green-500' : 'bg-red-500'}`} />
          <span>Cross-Origin Isolated: {testResults.crossOriginIsolated ? 'Yes' : 'No'}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`w-3 h-3 rounded-full ${testResults.sharedArrayBufferAvailable ? 'bg-green-500' : 'bg-red-500'}`} />
          <span>SharedArrayBuffer Available: {testResults.sharedArrayBufferAvailable ? 'Yes' : 'No'}</span>
        </div>
      </div>

      {!testResults.crossOriginIsolated && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-sm text-yellow-800">
            <strong>WebContainer requires Cross-Origin Isolation.</strong><br />
            Make sure your development server is configured with the required headers:
          </p>
          <ul className="mt-2 text-xs text-yellow-700 space-y-1">
            <li>• Cross-Origin-Embedder-Policy: require-corp</li>
            <li>• Cross-Origin-Opener-Policy: same-origin</li>
          </ul>
        </div>
      )}

      <div className="mt-4 flex items-center space-x-2">
        <Button onClick={handleRefresh} variant="outline" size="sm">
          Refresh Page
        </Button>
        <span className="text-xs text-muted-foreground">
          If WebContainer is already running, refresh to reset
        </span>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm text-muted-foreground">
          Show detailed information
        </summary>
        <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto">
          {JSON.stringify(testResults, null, 2)}
        </pre>
      </details>
    </div>
  );
}
