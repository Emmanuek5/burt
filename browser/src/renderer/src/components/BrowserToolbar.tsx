import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Home,
  Shield,
  AlertTriangle,
  Star,
  Bookmark,
  Settings,
  History,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "../lib/utils";

interface BrowserToolbarProps {
  currentUrl: string;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  onNavigate: (url: string) => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onRefresh: () => void;
  onBookmark?: () => void;
  onShowBookmarks?: () => void;
  isBookmarked?: boolean;
  onShowSettings?: () => void;
  onShowHistory?: () => void;
  onShowSecurity?: () => void;
}

export function BrowserToolbar({
  currentUrl,
  canGoBack,
  canGoForward,
  isLoading,
  onNavigate,
  onGoBack,
  onGoForward,
  onRefresh,
  onBookmark,
  onShowBookmarks,
  isBookmarked,
  onShowSettings,
  onShowHistory,
  onShowSecurity,
}: BrowserToolbarProps) {
  const [urlInput, setUrlInput] = useState(currentUrl);
  const [isEditing, setIsEditing] = useState(false);

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let url = urlInput.trim();

    // Auto-add protocol if missing
    if (!url.startsWith("burt://") && !url.startsWith("burts://")) {
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        // Default to burt:// protocol
        url = `burt://${url}`;
      }
    }

    onNavigate(url);
    setIsEditing(false);
  };

  const handleUrlFocus = () => {
    setIsEditing(true);
    setUrlInput(currentUrl);
  };

  const handleUrlBlur = () => {
    if (!isEditing) return;
    setIsEditing(false);
    setUrlInput(currentUrl);
  };

  const getSecurityIcon = () => {
    if (currentUrl.startsWith("burts://")) {
      return <Shield className="w-4 h-4 text-green-600" />;
    } else if (currentUrl.startsWith("burt://")) {
      return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    }
    return null;
  };

  const getDisplayUrl = () => {
    if (isEditing) return urlInput;
    return currentUrl;
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-background border-b border-border">
      {/* Navigation buttons */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          disabled={!canGoBack}
          onClick={onGoBack}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          disabled={!canGoForward}
          onClick={onGoForward}
        >
          <ArrowRight className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RotateCcw className={cn("w-4 h-4", isLoading && "animate-spin")} />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          onClick={() => onNavigate("")}
        >
          <Home className="w-4 h-4" />
        </Button>
      </div>

      {/* Bookmark controls */}
      <div className="flex items-center gap-1">
        {onBookmark && (
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={onBookmark}
            title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
          >
            <Star
              className={cn(
                "w-4 h-4",
                isBookmarked && "fill-yellow-400 text-yellow-400"
              )}
            />
          </Button>
        )}
      </div>

      {/* Address bar */}
      <form onSubmit={handleUrlSubmit} className="flex-1 flex items-center">
        <div className="relative flex-1 flex items-center">
          {/* Security icon */}
          <button
            type="button"
            onClick={onShowSecurity}
            className="absolute left-3 z-10 hover:bg-muted rounded p-1 transition-colors"
            title={`Security details for ${currentUrl}`}
          >
            {getSecurityIcon()}
          </button>

          {/* URL input */}
          <Input
            value={getDisplayUrl()}
            onChange={(e) => setUrlInput(e.target.value)}
            onFocus={handleUrlFocus}
            onBlur={handleUrlBlur}
            placeholder="Enter burt:// URL or search..."
            className={cn(
              "pl-10 pr-4 font-mono text-sm",
              currentUrl.startsWith("burts://") &&
                "border-green-200 focus:border-green-400",
              currentUrl.startsWith("burt://") &&
                "border-yellow-200 focus:border-yellow-400"
            )}
          />

          {/* Loading indicator */}
          {isLoading && (
            <div className="absolute right-3 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </form>

      {/* Additional controls */}
      <div className="flex items-center gap-1">
        {onShowBookmarks && (
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={onShowBookmarks}
            title="Show bookmarks"
          >
            <Bookmark className="w-4 h-4" />
          </Button>
        )}

        {onShowHistory && (
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={onShowHistory}
            title="Show history"
          >
            <History className="w-4 h-4" />
          </Button>
        )}

        {onShowSettings && (
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={onShowSettings}
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
