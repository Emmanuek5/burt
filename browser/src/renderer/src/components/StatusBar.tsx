import { Wifi, WifiOff, Shield, AlertTriangle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusBarProps {
  currentUrl: string;
  isLoading: boolean;
  connectionStatus: "connected" | "disconnected" | "connecting";
}

export function StatusBar({
  currentUrl,
  isLoading,
  connectionStatus,
}: StatusBarProps) {
  const getProtocolInfo = () => {
    if (currentUrl.startsWith("burts://")) {
      return {
        icon: <Shield className="w-3 h-3" />,
        text: "Secure Burt Protocol (BURTS)",
        className: "text-green-600",
      };
    } else if (currentUrl.startsWith("burt://")) {
      return {
        icon: <AlertTriangle className="w-3 h-3" />,
        text: "Burt Protocol (Development)",
        className: "text-yellow-600",
      };
    }
    return null;
  };

  const getConnectionIcon = () => {
    switch (connectionStatus) {
      case "connected":
        return <Wifi className="w-3 h-3 text-green-600" />;
      case "disconnected":
        return <WifiOff className="w-3 h-3 text-red-600" />;
      case "connecting":
        return <Clock className="w-3 h-3 text-yellow-600 animate-pulse" />;
      default:
        return <WifiOff className="w-3 h-3 text-gray-400" />;
    }
  };

  const protocolInfo = getProtocolInfo();

  return (
    <div className="flex items-center justify-between px-4 py-1 bg-muted/30 border-t border-border text-xs text-muted-foreground">
      {/* Left side - Protocol and connection status */}
      <div className="flex items-center gap-4">
        {/* Connection status */}
        <div className="flex items-center gap-1">
          {getConnectionIcon()}
          <span
            className={cn(
              connectionStatus === "connected" && "text-green-600",
              connectionStatus === "disconnected" && "text-red-600",
              connectionStatus === "connecting" && "text-yellow-600"
            )}
          >
            {connectionStatus === "connected" && "Connected"}
            {connectionStatus === "disconnected" && "Disconnected"}
            {connectionStatus === "connecting" && "Connecting..."}
          </span>
        </div>

        {/* Protocol info */}
        {protocolInfo && (
          <div
            className={cn("flex items-center gap-1", protocolInfo.className)}
          >
            {protocolInfo.icon}
            <span>{protocolInfo.text}</span>
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex items-center gap-1 text-blue-600">
            <div className="w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span>Loading...</span>
          </div>
        )}
      </div>

      {/* Right side - Current URL */}
      <div className="flex items-center gap-2 max-w-md">
        <span className="truncate font-mono">{currentUrl || "No URL"}</span>
      </div>
    </div>
  );
}





