import { useEffect, useRef, useState, memo } from "react";
import { AlertCircle, Wifi, WifiOff } from "lucide-react";
import { Button } from "./ui/button";
import { HomePage } from "./HomePage";
import { useNetworkStore } from "../stores/network-store";

interface WebViewProps {
  url: string;
  isLoading: boolean;
  onNavigate: (url: string) => void;
  tabId: string;
}

function WebViewComponent({ url, isLoading, onNavigate, tabId }: WebViewProps) {
  const [content, setContent] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<
    "connected" | "disconnected" | "connecting"
  >("connecting");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Cache content per URL to prevent reloading
  const contentCacheRef = useRef<Map<string, string>>(new Map());
  const { addRequest, updateRequest } = useNetworkStore();

  // Check if this is the homepage
  const isHomePage =
    !url || url === "" || url === "burt://new-tab" || url === "about:blank";

  // Load content from Electron protocol handler via IPC
  useEffect(() => {
    if (!url || isHomePage) return;

    // Check if we have cached content for this URL
    const cachedContent = contentCacheRef.current.get(url);
    if (cachedContent) {
      setContent(cachedContent);
      setConnectionStatus("connected");
      setError(null);
      return;
    }

    setError(null);
    setConnectionStatus("connecting");

    // Load content through IPC to the main process protocol handler
    if (url.startsWith("burt://") || url.startsWith("burts://")) {
      console.log("[renderer] Requesting via IPC:", url);

      // Create network request entry
      const requestId = `req_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const networkRequest = {
        id: requestId,
        url,
        method: "GET",
        startedAt: Date.now(),
        protocol: url.startsWith("burts://")
          ? ("burts" as const)
          : ("burt" as const),
        tabId,
      };
      addRequest(networkRequest);

      // Use the existing navigation IPC to get content
      window.electronAPI
        ?.navigateTo(url)
        .then(
          (result: {
            success: boolean;
            error?: string;
            content?: string;
            meta?: any;
          }) => {
            const size = result?.content ? String(result.content).length : 0;
            console.log("[renderer] IPC response:", {
              ok: result?.success,
              size,
              error: result?.error,
              meta: result?.meta,
            });

            // Update network request with response data
            updateRequest(requestId, {
              endedAt: Date.now(),
              status: result.meta?.status,
              statusText: result.meta?.statusText,
              durationMs: result.meta?.durationMs,
              contentLength: size,
              responseBody: result.content,
              error: result.error,
            });

            if (result.success && result.content) {
              setContent(result.content);
              setConnectionStatus("connected");
              // Cache the content
              contentCacheRef.current.set(url, result.content);
            } else {
              setError(result.error || "Failed to load content");
              setConnectionStatus("disconnected");
            }
          }
        )
        .catch((error: Error) => {
          console.error("[renderer] IPC error:", error);

          // Update network request with error
          updateRequest(requestId, {
            endedAt: Date.now(),
            error: error.message,
          });

          setError(error.message);
          setConnectionStatus("disconnected");
        });
    } else {
      setError("Only burt:// and burts:// protocols are supported");
      setConnectionStatus("disconnected");
    }
  }, [url, isHomePage, tabId, addRequest, updateRequest]);

  const handleRetry = () => {
    onNavigate(url);
  };

  // Show homepage for new tabs or homepage URLs
  if (isHomePage && !isLoading) {
    return <HomePage onNavigate={onNavigate} />;
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Connection Failed</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <div className="space-y-2">
            <Button onClick={handleRetry}>Try Again</Button>
            <p className="text-sm text-muted-foreground">
              Make sure the Burt Protocol server is running
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || connectionStatus === "connecting") {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Connecting to {url}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Connection status indicator */}
      <div className="flex items-center gap-2 px-4 py-1 bg-muted/30 border-b text-xs">
        {connectionStatus === "connected" ? (
          <>
            <Wifi className="w-3 h-3 text-green-600" />
            <span className="text-green-600">Connected via Burt Protocol</span>
          </>
        ) : (
          <>
            <WifiOff className="w-3 h-3 text-red-600" />
            <span className="text-red-600">Disconnected</span>
          </>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 webview-content">
        <iframe
          ref={iframeRef}
          key={url} // Key prevents iframe reload when switching between same URLs
          srcDoc={content}
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          title="Burt Protocol Content"
          onLoad={() => {
            console.log("Iframe loaded successfully for:", url);
            if (url.startsWith("burt://") || url.startsWith("burts://")) {
              setConnectionStatus("connected");
            }
          }}
          onError={(e) => {
            console.error("Iframe failed to load:", url, e);
            setConnectionStatus("disconnected");
            setError("Failed to load content from server");
          }}
        />
      </div>
    </div>
  );
}

// Memoize the component to prevent unnecessary re-renders
export const WebView = memo(WebViewComponent);
