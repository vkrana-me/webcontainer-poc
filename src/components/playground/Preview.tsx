import React, { useCallback, useEffect, useRef } from "react";
import { RefreshCw, ExternalLink, AlertCircle } from "lucide-react";
import { usePlaygroundStore } from "../../store";
import { Button } from "../ui/Button";
import { cn } from "../../lib/utils";

interface PreviewProps {
  className?: string;
}

export function Preview({ className }: PreviewProps) {
  const { preview, webContainer, refreshPreview, setPreviewUrl } =
    usePlaygroundStore();

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleRefresh = useCallback(() => {
    refreshPreview();
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  }, [refreshPreview]);

  const handleOpenExternal = useCallback(() => {
    if (preview.url) {
      window.open(preview.url, "_blank");
    }
  }, [preview.url]);

  // Auto-refresh when preview URL changes
  useEffect(() => {
    console.log('Preview URL changed:', preview.url);
    console.log('WebContainer status:', webContainer.status);
    console.log('WebContainer error:', webContainer.error);
    
    if (preview.url && iframeRef.current) {
      console.log('Setting iframe src to:', preview.url);
      iframeRef.current.src = preview.url;
    }
  }, [preview.url, preview.refreshKey, webContainer.status, webContainer.error]);

  console.log('Preview component render:', { 
    visible: preview.visible, 
    url: preview.url, 
    status: webContainer.status,
    error: webContainer.error 
  });

  if (!preview.visible) {
    console.log('Preview not visible, returning null');
    return null;
  }

  const isLoading = webContainer.status === "booting";
  const hasError = webContainer.status === "error" || !preview.url;

  return (
    <div
      className={cn("h-full bg-background border-l flex flex-col", className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/50">
        <div className="flex items-center space-x-2">
          <h3 className="text-sm font-semibold">Preview</h3>
          {isLoading && (
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
              <span>Starting...</span>
            </div>
          )}
          {webContainer.status === "ready" && preview.url && (
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Ready</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={!preview.url}
            className="h-8 w-8 p-0"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenExternal}
            disabled={!preview.url}
            className="h-8 w-8 p-0"
          >
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">
                Starting development server...
              </p>
            </div>
          </div>
        )}

        {hasError && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background">
            <div className="text-center max-w-md px-4">
              <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h4 className="text-lg font-semibold mb-2">
                Preview Unavailable
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                {webContainer.error ||
                  "The development server is not running or the preview URL is not available."}
              </p>
              <Button onClick={handleRefresh} variant="outline" size="sm">
                Try Again
              </Button>
              {preview.url && (
                <Button
                  onClick={() => window.open(preview.url ?? "", "_blank")}
                  variant="outline"
                  size="sm"
                >
                  Open in New Tab
                </Button>
              )}
            </div>
          </div>
        )}

        {preview.url && !isLoading && (
          <iframe
            ref={iframeRef}
            src={preview.url}
            className="w-full h-full border-0"
            title="Preview"
            // sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          />
        )}
      </div>

      {/* URL Bar */}
      {preview.url && (
        <div className="p-2 border-t bg-muted/30">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-muted-foreground">URL:</span>
            <code className="flex-1 px-2 py-1 bg-background rounded border text-xs font-mono truncate">
              {preview.url}
            </code>
          </div>
        </div>
      )}
    </div>
  );
}
