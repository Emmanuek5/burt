import { useState } from "react";
import {
  useHistoryStore,
  HistoryEntry,
  HistoryDay,
} from "../stores/history-store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "./ui/context-menu";
import {
  Search,
  History,
  Trash2,
  Download,
  Upload,
  Shield,
  Globe,
  Clock,
  TrendingUp,
  Calendar,
  BarChart3,
} from "lucide-react";
import { cn } from "../lib/utils";

interface HistoryPanelProps {
  onNavigate: (url: string) => void;
}

export function HistoryPanel({ onNavigate }: HistoryPanelProps) {
  const {
    searchHistory,
    getHistoryByDays,
    getRecentHistory,
    getFrequentSites,
    getHistoryStats,
    removeEntry,
    clearHistory,
    exportHistory,
    importHistory,
  } = useHistoryStore();

  const [searchQuery, setSearchQuery] = useState("");

  const filteredEntries = searchQuery
    ? searchHistory(searchQuery)
    : getRecentHistory(100);

  const historyByDays = getHistoryByDays(7);
  const frequentSites = getFrequentSites(10);
  const stats = getHistoryStats();

  const handleExportHistory = () => {
    const data = exportHistory();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `burt-history-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportHistory = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        importHistory(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold">History</h3>
          <div className="flex gap-2">
            <Badge variant="outline">{stats.totalVisits} visits</Badge>
            <Badge variant="outline">{stats.uniqueSites} sites</Badge>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={() => clearHistory(30)}
            className="text-destructive hidden sm:inline-flex"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Old
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => clearHistory(30)}
            className="text-destructive inline-flex sm:hidden"
          >
            <Trash2 className="h-4 w-4" />
          </Button>

          <Button size="sm" variant="outline" onClick={handleExportHistory}>
            <Download className="h-4 w-4" />
          </Button>

          <label className="cursor-pointer">
            <Button size="sm" variant="outline" asChild>
              <span>
                <Upload className="h-4 w-4" />
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={handleImportHistory}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <Tabs defaultValue="recent" className="flex-1">
        <TabsList className="w-full">
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="frequent">Frequent</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="recent" className="flex-1">
          <HistoryList
            entries={filteredEntries}
            onNavigate={onNavigate}
            onDelete={removeEntry}
            showDate={true}
          />
        </TabsContent>

        <TabsContent value="frequent" className="flex-1">
          <FrequentSites sites={frequentSites} onNavigate={onNavigate} />
        </TabsContent>

        <TabsContent value="timeline" className="flex-1">
          <TimelineView
            historyByDays={historyByDays}
            onNavigate={onNavigate}
            onDelete={removeEntry}
          />
        </TabsContent>

        <TabsContent value="stats" className="flex-1">
          <StatsView stats={stats} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface HistoryListProps {
  entries: HistoryEntry[];
  onNavigate: (url: string) => void;
  onDelete: (id: string) => void;
  showDate?: boolean;
}

function HistoryList({
  entries,
  onNavigate,
  onDelete,
  showDate,
}: HistoryListProps) {
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return "";
    const seconds = Math.floor(duration / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-2">
        {entries.map((entry) => (
          <ContextMenu key={entry.id}>
            <ContextMenuTrigger>
              <div
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors",
                  entry.protocol === "burts" &&
                    "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20"
                )}
                onClick={() => onNavigate(entry.url)}
              >
                <div className="flex-shrink-0">
                  {entry.protocol === "burts" ? (
                    <Shield className="h-4 w-4 text-green-600" />
                  ) : (
                    <Globe className="h-4 w-4 text-blue-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium truncate">{entry.title}</h4>
                    <Badge
                      variant={
                        entry.protocol === "burts" ? "default" : "secondary"
                      }
                      className="text-xs"
                    >
                      {entry.protocol.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {entry.url}
                  </p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(entry.visitedAt)}
                    </span>
                    {showDate && <span>{formatDate(entry.visitedAt)}</span>}
                    {entry.duration && (
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {formatDuration(entry.duration)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={() => onNavigate(entry.url)}>
                Open
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => navigator.clipboard.writeText(entry.url)}
              >
                Copy URL
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                onClick={() => onDelete(entry.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ))}

        {entries.length === 0 && (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <div className="text-center">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No history found</p>
              <p className="text-sm">Start browsing BURT sites!</p>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function FrequentSites({
  sites,
  onNavigate,
}: {
  sites: { url: string; count: number; lastVisit: number }[];
  onNavigate: (url: string) => void;
}) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-2">
        {sites.map((site, index) => (
          <div
            key={site.url}
            className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
            onClick={() => onNavigate(site.url)}
          >
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-semibold text-primary">
                {index + 1}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-medium truncate">{site.url}</h4>
                <Badge variant="outline" className="text-xs">
                  {site.count} visits
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Last visit: {formatDate(site.lastVisit)}
              </p>
            </div>
          </div>
        ))}

        {sites.length === 0 && (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No frequent sites yet</p>
              <p className="text-sm">
                Visit sites multiple times to see them here
              </p>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function TimelineView({
  historyByDays,
  onNavigate,
  onDelete,
}: {
  historyByDays: HistoryDay[];
  onNavigate: (url: string) => void;
  onDelete: (id: string) => void;
}) {
  const formatDayHeader = (date: string) => {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    if (date === today) return "Today";
    if (date === yesterday) return "Yesterday";
    return new Date(date).toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-6">
        {historyByDays.map((day) => (
          <div key={day.date}>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">
                {formatDayHeader(day.date)}
              </h3>
              <Badge variant="outline" className="text-xs">
                {day.entries.length} visits
              </Badge>
            </div>
            <div className="space-y-1 ml-6">
              <HistoryList
                entries={day.entries}
                onNavigate={onNavigate}
                onDelete={onDelete}
                showDate={false}
              />
            </div>
          </div>
        ))}

        {historyByDays.length === 0 && (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <div className="text-center">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent history</p>
              <p className="text-sm">Your browsing timeline will appear here</p>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function StatsView({
  stats,
}: {
  stats: {
    totalVisits: number;
    uniqueSites: number;
    burtSites: number;
    burtsSites: number;
    todayVisits: number;
  };
}) {
  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-lg border bg-card">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              <h4 className="font-semibold">Total Visits</h4>
            </div>
            <p className="text-2xl font-bold">{stats.totalVisits}</p>
          </div>

          <div className="p-4 rounded-lg border bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <h4 className="font-semibold">Unique Sites</h4>
            </div>
            <p className="text-2xl font-bold">{stats.uniqueSites}</p>
          </div>

          <div className="p-4 rounded-lg border bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <h4 className="font-semibold">BURT Sites</h4>
            </div>
            <p className="text-2xl font-bold">{stats.burtSites}</p>
          </div>

          <div className="p-4 rounded-lg border bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-green-600" />
              <h4 className="font-semibold">BURTS Sites</h4>
            </div>
            <p className="text-2xl font-bold">{stats.burtsSites}</p>
          </div>
        </div>

        <div className="p-4 rounded-lg border bg-card">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-orange-600" />
            <h4 className="font-semibold">Today's Activity</h4>
          </div>
          <p className="text-2xl font-bold">{stats.todayVisits}</p>
          <p className="text-sm text-muted-foreground">visits today</p>
        </div>

        <div className="p-4 rounded-lg border bg-card">
          <h4 className="font-semibold mb-3">Protocol Distribution</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">BURT Protocol</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{
                      width: `${
                        (stats.burtSites /
                          (stats.burtSites + stats.burtsSites)) *
                        100
                      }%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium">{stats.burtSites}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">BURTS Protocol</span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-600"
                    style={{
                      width: `${
                        (stats.burtsSites /
                          (stats.burtSites + stats.burtsSites)) *
                        100
                      }%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium">{stats.burtsSites}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
