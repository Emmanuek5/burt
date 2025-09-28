import { X, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import type { Tab } from "../App";

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onTabSelect: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onNewTab: () => void;
}

export function TabBar({
  tabs,
  activeTabId,
  onTabSelect,
  onTabClose,
  onNewTab,
}: TabBarProps) {
  return (
    <div className="flex items-center bg-muted/30 border-b border-border px-2 py-1">
      {/* Tabs */}
      <div className="flex items-center flex-1 overflow-x-auto">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={cn(
              "flex items-center min-w-0 max-w-[200px] px-3 py-2 mx-1 rounded-t-md cursor-pointer group transition-colors",
              tab.id === activeTabId
                ? "bg-background border-t border-l border-r border-border"
                : "bg-muted/50 hover:bg-muted"
            )}
            onClick={() => onTabSelect(tab.id)}
          >
            {/* Loading indicator */}
            {tab.loading && (
              <div className="w-3 h-3 mr-2 border border-primary border-t-transparent rounded-full animate-spin" />
            )}

            {/* Tab title */}
            <span className="flex-1 truncate text-sm">{tab.title}</span>

            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              className="w-5 h-5 ml-2 opacity-0 group-hover:opacity-100 hover:bg-destructive/20"
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(tab.id);
              }}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        ))}
      </div>

      {/* New tab button */}
      <Button
        variant="ghost"
        size="icon"
        className="w-8 h-8 ml-2"
        onClick={onNewTab}
      >
        <Plus className="w-4 h-4" />
      </Button>
    </div>
  );
}
