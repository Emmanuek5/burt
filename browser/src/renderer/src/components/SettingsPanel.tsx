import { useState } from "react";
import { useSettingsStore, BurtServerConfig } from "../stores/settings-store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "./ui/context-menu";
import {
  Settings,
  Palette,
  Shield,
  Network,
  Code,
  Server,
  Download,
  Upload,
  Plus,
  Edit,
  Trash2,
  Star,
  RefreshCw,
} from "lucide-react";
import { cn } from "../lib/utils";

interface SettingsPanelProps {
  onClose?: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const {
    settings,
    updateSettings,
    resetSettings,
    exportSettings,
    importSettings,
    addServer,
    updateServer,
    removeServer,
    setDefaultServer,
  } = useSettingsStore();

  const [editingServer, setEditingServer] = useState<BurtServerConfig | null>(
    null
  );
  const [isAddingServer, setIsAddingServer] = useState(false);

  const handleExportSettings = () => {
    const data = exportSettings();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `burt-settings-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        importSettings(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Settings</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={handleExportSettings}>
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
              onChange={handleImportSettings}
              className="hidden"
            />
          </label>

          {onClose && (
            <Button size="sm" variant="ghost" onClick={onClose}>
              ✕
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="appearance" className="flex-1">
        <TabsList className="w-full grid grid-cols-5">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="network">Network</TabsTrigger>
          <TabsTrigger value="servers">Servers</TabsTrigger>
          <TabsTrigger value="developer">Developer</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="flex-1">
          <AppearanceSettings
            settings={settings.appearance}
            updateSettings={updateSettings}
          />
        </TabsContent>

        <TabsContent value="privacy" className="flex-1">
          <PrivacySettings
            settings={settings.privacy}
            updateSettings={updateSettings}
          />
        </TabsContent>

        <TabsContent value="network" className="flex-1">
          <NetworkSettings
            settings={settings.network}
            updateSettings={updateSettings}
          />
        </TabsContent>

        <TabsContent value="servers" className="flex-1">
          <ServersSettings
            servers={settings.servers}
            onAddServer={addServer}
            onUpdateServer={updateServer}
            onRemoveServer={removeServer}
            onSetDefaultServer={setDefaultServer}
            editingServer={editingServer}
            setEditingServer={setEditingServer}
            isAddingServer={isAddingServer}
            setIsAddingServer={setIsAddingServer}
          />
        </TabsContent>

        <TabsContent value="developer" className="flex-1">
          <DeveloperSettings
            settings={settings.developer}
            updateSettings={updateSettings}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AppearanceSettings({
  settings,
  updateSettings,
}: {
  settings: any;
  updateSettings: any;
}) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            <h3 className="text-lg font-semibold">Appearance</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Theme</label>
              <div className="flex gap-2">
                {["light", "dark", "system"].map((theme) => (
                  <Button
                    key={theme}
                    variant={settings.theme === theme ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSettings("appearance", { theme })}
                  >
                    {theme.charAt(0).toUpperCase() + theme.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Font Size
              </label>
              <div className="flex gap-2">
                {["small", "medium", "large"].map((size) => (
                  <Button
                    key={size}
                    variant={settings.fontSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      updateSettings("appearance", { fontSize: size })
                    }
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Accent Color
              </label>
              <div className="flex gap-2 flex-wrap">
                {[
                  "#3b82f6",
                  "#ef4444",
                  "#10b981",
                  "#f59e0b",
                  "#8b5cf6",
                  "#ec4899",
                  "#06b6d4",
                  "#84cc16",
                ].map((color) => (
                  <button
                    key={color}
                    className={cn(
                      "w-8 h-8 rounded-full border-2",
                      settings.accentColor === color
                        ? "border-foreground"
                        : "border-border"
                    )}
                    style={{ backgroundColor: color }}
                    onClick={() =>
                      updateSettings("appearance", { accentColor: color })
                    }
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.compactMode}
                  onChange={(e) =>
                    updateSettings("appearance", {
                      compactMode: e.target.checked,
                    })
                  }
                />
                <span className="text-sm">Compact mode</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.showFavicons}
                  onChange={(e) =>
                    updateSettings("appearance", {
                      showFavicons: e.target.checked,
                    })
                  }
                />
                <span className="text-sm">Show favicons</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.animations}
                  onChange={(e) =>
                    updateSettings("appearance", {
                      animations: e.target.checked,
                    })
                  }
                />
                <span className="text-sm">Enable animations</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function PrivacySettings({
  settings,
  updateSettings,
}: {
  settings: any;
  updateSettings: any;
}) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <h3 className="text-lg font-semibold">Privacy & Security</h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-sm">Save browsing history</span>
              <input
                type="checkbox"
                checked={settings.saveHistory}
                onChange={(e) =>
                  updateSettings("privacy", { saveHistory: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Save cookies</span>
              <input
                type="checkbox"
                checked={settings.saveCookies}
                onChange={(e) =>
                  updateSettings("privacy", { saveCookies: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Auto-bookmark visited sites</span>
              <input
                type="checkbox"
                checked={settings.autoBookmark}
                onChange={(e) =>
                  updateSettings("privacy", { autoBookmark: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Tracking protection</span>
              <input
                type="checkbox"
                checked={settings.trackingProtection}
                onChange={(e) =>
                  updateSettings("privacy", {
                    trackingProtection: e.target.checked,
                  })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Block advertisements</span>
              <input
                type="checkbox"
                checked={settings.blockAds}
                onChange={(e) =>
                  updateSettings("privacy", { blockAds: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Allow JavaScript</span>
              <input
                type="checkbox"
                checked={settings.allowJavaScript}
                onChange={(e) =>
                  updateSettings("privacy", {
                    allowJavaScript: e.target.checked,
                  })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Allow WebGL</span>
              <input
                type="checkbox"
                checked={settings.allowWebGL}
                onChange={(e) =>
                  updateSettings("privacy", { allowWebGL: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Allow notifications</span>
              <input
                type="checkbox"
                checked={settings.allowNotifications}
                onChange={(e) =>
                  updateSettings("privacy", {
                    allowNotifications: e.target.checked,
                  })
                }
              />
            </label>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function NetworkSettings({
  settings,
  updateSettings,
}: {
  settings: any;
  updateSettings: any;
}) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4" />
            <h3 className="text-lg font-semibold">Network</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Connection Timeout (ms)
              </label>
              <Input
                type="number"
                value={settings.connectionTimeout}
                onChange={(e) =>
                  updateSettings("network", {
                    connectionTimeout: parseInt(e.target.value),
                  })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Request Timeout (ms)
              </label>
              <Input
                type="number"
                value={settings.requestTimeout}
                onChange={(e) =>
                  updateSettings("network", {
                    requestTimeout: parseInt(e.target.value),
                  })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Max Concurrent Connections
              </label>
              <Input
                type="number"
                value={settings.maxConcurrentConnections}
                onChange={(e) =>
                  updateSettings("network", {
                    maxConcurrentConnections: parseInt(e.target.value),
                  })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Cache Size (MB)
              </label>
              <Input
                type="number"
                value={settings.cacheSize}
                onChange={(e) =>
                  updateSettings("network", {
                    cacheSize: parseInt(e.target.value),
                  })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Cache TTL (minutes)
              </label>
              <Input
                type="number"
                value={settings.cacheTTL}
                onChange={(e) =>
                  updateSettings("network", {
                    cacheTTL: parseInt(e.target.value),
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.enablePipelining}
                  onChange={(e) =>
                    updateSettings("network", {
                      enablePipelining: e.target.checked,
                    })
                  }
                />
                <span className="text-sm">Enable pipelining</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.proxyEnabled}
                  onChange={(e) =>
                    updateSettings("network", {
                      proxyEnabled: e.target.checked,
                    })
                  }
                />
                <span className="text-sm">Enable proxy</span>
              </label>
            </div>

            {settings.proxyEnabled && (
              <div className="space-y-4 ml-6 pl-4 border-l">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Proxy Host
                  </label>
                  <Input
                    value={settings.proxyHost || ""}
                    onChange={(e) =>
                      updateSettings("network", { proxyHost: e.target.value })
                    }
                    placeholder="proxy.example.com"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Proxy Port
                  </label>
                  <Input
                    type="number"
                    value={settings.proxyPort || ""}
                    onChange={(e) =>
                      updateSettings("network", {
                        proxyPort: parseInt(e.target.value),
                      })
                    }
                    placeholder="8080"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function ServersSettings({
  servers,
  onAddServer,
  onUpdateServer,
  onRemoveServer,
  onSetDefaultServer,
  editingServer,
  setEditingServer,
  isAddingServer,
  setIsAddingServer,
}: {
  servers: BurtServerConfig[];
  onAddServer: any;
  onUpdateServer: any;
  onRemoveServer: any;
  onSetDefaultServer: any;
  editingServer: BurtServerConfig | null;
  setEditingServer: any;
  isAddingServer: boolean;
  setIsAddingServer: any;
}) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4" />
              <h3 className="text-lg font-semibold">BURT Servers</h3>
            </div>
            <Dialog open={isAddingServer} onOpenChange={setIsAddingServer}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Server
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add BURT Server</DialogTitle>
                </DialogHeader>
                <ServerForm
                  onSubmit={(data) => {
                    onAddServer(data);
                    setIsAddingServer(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-2">
            {servers.map((server) => (
              <ContextMenu key={server.id}>
                <ContextMenuTrigger>
                  <div
                    className={cn(
                      "p-4 rounded-lg border transition-colors cursor-pointer",
                      server.isDefault
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                          {server.protocol === "burts" ? (
                            <Shield className="h-4 w-4 text-green-600" />
                          ) : (
                            <Server className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{server.name}</h4>
                            {server.isDefault && (
                              <Star className="h-3 w-3 text-yellow-500 fill-current" />
                            )}
                            <Badge
                              variant={
                                server.protocol === "burts"
                                  ? "default"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {server.protocol.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {server.host}:{server.port}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {server.autoConnect && (
                          <Badge variant="outline" className="text-xs">
                            Auto-connect
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                  {!server.isDefault && (
                    <ContextMenuItem
                      onClick={() => onSetDefaultServer(server.id)}
                    >
                      <Star className="h-4 w-4 mr-2" />
                      Set as Default
                    </ContextMenuItem>
                  )}
                  <ContextMenuItem onClick={() => setEditingServer(server)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    onClick={() => onRemoveServer(server.id)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            ))}
          </div>

          {servers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Server className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No BURT servers configured</p>
              <p className="text-sm">Add a server to get started</p>
            </div>
          )}
        </div>

        {/* Edit Server Dialog */}
        {editingServer && (
          <Dialog
            open={!!editingServer}
            onOpenChange={() => setEditingServer(null)}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Server</DialogTitle>
              </DialogHeader>
              <ServerForm
                server={editingServer}
                onSubmit={(data) => {
                  onUpdateServer(editingServer.id, data);
                  setEditingServer(null);
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </ScrollArea>
  );
}

function DeveloperSettings({
  settings,
  updateSettings,
}: {
  settings: any;
  updateSettings: any;
}) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Code className="h-4 w-4" />
            <h3 className="text-lg font-semibold">Developer</h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-sm">Enable Developer Tools</span>
              <input
                type="checkbox"
                checked={settings.enableDevTools}
                onChange={(e) =>
                  updateSettings("developer", {
                    enableDevTools: e.target.checked,
                  })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Show Network Panel</span>
              <input
                type="checkbox"
                checked={settings.showNetworkPanel}
                onChange={(e) =>
                  updateSettings("developer", {
                    showNetworkPanel: e.target.checked,
                  })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Enable Verbose Logging</span>
              <input
                type="checkbox"
                checked={settings.enableVerboseLogging}
                onChange={(e) =>
                  updateSettings("developer", {
                    enableVerboseLogging: e.target.checked,
                  })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Show Protocol Messages</span>
              <input
                type="checkbox"
                checked={settings.showProtocolMessages}
                onChange={(e) =>
                  updateSettings("developer", {
                    showProtocolMessages: e.target.checked,
                  })
                }
              />
            </label>

            <label className="flex items-center justify-between">
              <span className="text-sm">Enable Performance Metrics</span>
              <input
                type="checkbox"
                checked={settings.enablePerformanceMetrics}
                onChange={(e) =>
                  updateSettings("developer", {
                    enablePerformanceMetrics: e.target.checked,
                  })
                }
              />
            </label>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Log Level
              </label>
              <div className="flex gap-2">
                {["debug", "info", "warn", "error"].map((level) => (
                  <Button
                    key={level}
                    variant={
                      settings.logLevel === level ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() =>
                      updateSettings("developer", { logLevel: level })
                    }
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function ServerForm({
  server,
  onSubmit,
}: {
  server?: BurtServerConfig;
  onSubmit: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: server?.name || "",
    host: server?.host || "localhost",
    port: server?.port || 3000,
    protocol: server?.protocol || "burt",
    autoConnect: server?.autoConnect || false,
    timeout: server?.timeout || 10000,
    heartbeat: server?.heartbeat || true,
    reconnect: server?.reconnect || true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium mb-2 block">Server Name</label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Host</label>
        <Input
          value={formData.host}
          onChange={(e) => setFormData({ ...formData, host: e.target.value })}
          required
        />
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Port</label>
        <Input
          type="number"
          value={formData.port}
          onChange={(e) =>
            setFormData({ ...formData, port: parseInt(e.target.value) })
          }
          required
        />
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Protocol</label>
        <div className="flex gap-2">
          {["burt", "burts"].map((protocol) => (
            <Button
              key={protocol}
              type="button"
              variant={formData.protocol === protocol ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setFormData({ ...formData, protocol: protocol as any })
              }
            >
              {protocol.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Timeout (ms)</label>
        <Input
          type="number"
          value={formData.timeout}
          onChange={(e) =>
            setFormData({ ...formData, timeout: parseInt(e.target.value) })
          }
        />
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.autoConnect}
            onChange={(e) =>
              setFormData({ ...formData, autoConnect: e.target.checked })
            }
          />
          <span className="text-sm">Auto-connect on startup</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.heartbeat}
            onChange={(e) =>
              setFormData({ ...formData, heartbeat: e.target.checked })
            }
          />
          <span className="text-sm">Enable heartbeat</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.reconnect}
            onChange={(e) =>
              setFormData({ ...formData, reconnect: e.target.checked })
            }
          />
          <span className="text-sm">Auto-reconnect</span>
        </label>
      </div>

      <Button type="submit" className="w-full">
        {server ? "Update Server" : "Add Server"}
      </Button>
    </form>
  );
}
