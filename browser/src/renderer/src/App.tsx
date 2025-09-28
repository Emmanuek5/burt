import { useState, useEffect, useRef } from "react";
import { BrowserToolbar } from "./components/BrowserToolbar";
import { TabBar } from "./components/TabBar";
import { WebView } from "./components/WebView";
import { StatusBar } from "./components/StatusBar";
import { NetworkPanel } from "./components/NetworkPanel";
import { BookmarksPanel } from "./components/BookmarksPanel";
import { HistoryPanel } from "./components/HistoryPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { SecurityPanel, mockSecurityInfo } from "./components/SecurityPanel";
import { useBookmarksStore } from "./stores/bookmarks-store";
import { useHistoryStore } from "./stores/history-store";
import { useSettingsStore } from "./stores/settings-store";
import { useTheme } from "./hooks/useTheme";

export interface Tab {
  id: string;
  title: string;
  url: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
}

function App() {
  // Initialize theme
  useTheme();

  const [tabs, setTabs] = useState<Tab[]>([
    {
      id: "1",
      title: "New Tab",
      url: "burt://new-tab",
      loading: false,
      canGoBack: false,
      canGoForward: false,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState("1");
  const [showDevTools, setShowDevTools] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [activePanel, setActivePanel] = useState<
    "network" | "bookmarks" | "history" | "settings" | "security"
  >("network");
  const [showSettings, setShowSettings] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [devToolsWidth, setDevToolsWidth] = useState(600);
  const [isResizing, setIsResizing] = useState(false);
  const [currentSecurityInfo, setCurrentSecurityInfo] = useState<any>(null);
  const resizeRef = useRef<HTMLDivElement>(null);

  // Bookmarks functionality
  const { addBookmark, removeBookmark, isBookmarked, incrementVisitCount } =
    useBookmarksStore();

  // History functionality
  const { addEntry: addHistoryEntry } = useHistoryStore();

  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  // Handle navigation
  const handleNavigate = (url: string) => {
    if (!activeTab) return;

    setTabs((prevTabs) =>
      prevTabs.map((tab) =>
        tab.id === activeTabId
          ? { ...tab, url, loading: true, title: "Loading..." }
          : tab
      )
    );

    // Increment visit count for bookmarked sites
    if (isBookmarked(url)) {
      incrementVisitCount(url);
    }

    // Navigate through Electron
    window.electronAPI
      ?.navigateTo(url)
      .then(
        (result: {
          success: boolean;
          error?: string;
          content?: string;
          meta?: any;
        }) => {
          if (result.success) {
            // Update tab when navigation completes
            const newTitle = new URL(url).hostname;
            setTabs((prevTabs) =>
              prevTabs.map((tab) =>
                tab.id === activeTabId
                  ? { ...tab, loading: false, title: newTitle }
                  : tab
              )
            );

            // Store security information if available
            if (result.meta?.securityInfo) {
              setCurrentSecurityInfo(result.meta.securityInfo);
            }

            // Add to history (skip new-tab page)
            if (url !== "burt://new-tab") {
              const protocol = url.startsWith("burts://") ? "burts" : "burt";
              addHistoryEntry({
                url,
                title: newTitle,
                protocol,
                tabId: activeTabId,
              });
            }
          } else {
            console.error("Navigation failed:", result.error);
            setTabs((prevTabs) =>
              prevTabs.map((tab) =>
                tab.id === activeTabId
                  ? { ...tab, loading: false, title: "Error" }
                  : tab
              )
            );
          }
        }
      )
      .catch((error: Error) => {
        console.error("Navigation error:", error);
        setTabs((prevTabs) =>
          prevTabs.map((tab) =>
            tab.id === activeTabId
              ? { ...tab, loading: false, title: "Error" }
              : tab
          )
        );
      });
  };

  // Handle new tab
  const handleNewTab = () => {
    const newTab: Tab = {
      id: Date.now().toString(),
      title: "New Tab",
      url: "burt://new-tab",
      loading: false,
      canGoBack: false,
      canGoForward: false,
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newTab.id);
  };

  // Handle close tab
  const handleCloseTab = (tabId: string) => {
    const newTabs = tabs.filter((tab) => tab.id !== tabId);
    if (newTabs.length === 0) {
      // Create a new tab if all tabs are closed
      handleNewTab();
      return;
    }

    setTabs(newTabs);

    // If we closed the active tab, switch to the first remaining tab
    if (tabId === activeTabId) {
      setActiveTabId(newTabs[0].id);
    }
  };

  // Handle back/forward navigation
  const handleGoBack = () => {
    window.electronAPI?.navigateBack();
  };

  const handleGoForward = () => {
    window.electronAPI?.navigateForward();
  };

  const handleRefresh = () => {
    if (!activeTab) return;
    handleNavigate(activeTab.url);
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = () => {
    if (!activeTab?.url || activeTab.url === "burt://new-tab") return;

    if (isBookmarked(activeTab.url)) {
      // Find and remove bookmark
      const bookmarks = useBookmarksStore.getState().bookmarks;
      const bookmark = bookmarks.find((b) => b.url === activeTab.url);
      if (bookmark) {
        removeBookmark(bookmark.id);
      }
    } else {
      // Add bookmark
      const protocol = activeTab.url.startsWith("burts://") ? "burts" : "burt";
      addBookmark({
        title: activeTab.title,
        url: activeTab.url,
        protocol,
        tags: [],
      });
    }
  };

  // Handle showing bookmarks
  const handleShowBookmarks = () => {
    setShowBookmarks(!showBookmarks);
    setShowHistory(false); // Close history if open
    if (!showBookmarks) {
      setActivePanel("bookmarks");
    }
  };

  // Handle showing history
  const handleShowHistory = () => {
    setShowHistory(!showHistory);
    setShowBookmarks(false); // Close bookmarks if open
    if (!showHistory) {
      setActivePanel("history");
    }
  };

  // Handle showing security
  const handleShowSecurity = () => {
    setShowSecurity(true);
  };

  // Set up Electron event listeners
  useEffect(() => {
    if (window.electronAPI) {
      // Handle menu-triggered navigation
      window.electronAPI.onNavigateBack(handleGoBack);
      window.electronAPI.onNavigateForward(handleGoForward);
      window.electronAPI.onReloadPage(handleRefresh);
      window.electronAPI.onNewTab(handleNewTab);
      window.electronAPI.onCloseTab(() => {
        if (activeTab) {
          handleCloseTab(activeTab.id);
        }
      });
      window.electronAPI.onNavigateHome(() => {
        handleNavigate("burt://new-tab");
      });

      return () => {
        // Cleanup listeners
        if (window.electronAPI) {
          window.electronAPI.removeAllListeners("navigate-back");
          window.electronAPI.removeAllListeners("navigate-forward");
          window.electronAPI.removeAllListeners("reload-page");
          window.electronAPI.removeAllListeners("new-tab");
          window.electronAPI.removeAllListeners("close-tab");
          window.electronAPI.removeAllListeners("navigate-home");
        }
      };
    }
  }, [activeTab, tabs]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F12" || (e.ctrlKey && e.shiftKey && e.key === "I")) {
        e.preventDefault();
        setShowDevTools(!showDevTools);
      }
      // Toggle bookmark panel with Ctrl+Shift+B
      if (e.ctrlKey && e.shiftKey && e.key === "B") {
        e.preventDefault();
        handleShowBookmarks();
      }
      // Toggle history panel with Ctrl+H
      if (e.ctrlKey && e.key === "h") {
        e.preventDefault();
        handleShowHistory();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDevTools, showBookmarks, showHistory]);

  // Add/remove resize cursor class when resizing
  useEffect(() => {
    if (isResizing) {
      document.body.classList.add("resizing");
    } else {
      document.body.classList.remove("resizing");
    }
  }, [isResizing]);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Tab Bar */}
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onTabSelect={setActiveTabId}
        onTabClose={handleCloseTab}
        onNewTab={handleNewTab}
      />

      {/* Browser Toolbar */}
      <BrowserToolbar
        currentUrl={activeTab?.url || ""}
        canGoBack={activeTab?.canGoBack || false}
        canGoForward={activeTab?.canGoForward || false}
        isLoading={activeTab?.loading || false}
        onNavigate={handleNavigate}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onRefresh={handleRefresh}
        onBookmark={handleBookmarkToggle}
        onShowBookmarks={handleShowBookmarks}
        isBookmarked={activeTab?.url ? isBookmarked(activeTab.url) : false}
        onShowSettings={() => setShowSettings(true)}
        onShowHistory={handleShowHistory}
        onShowSecurity={handleShowSecurity}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex">
        <div className="flex-1 flex flex-col">
          <WebView
            url={activeTab?.url || ""}
            isLoading={activeTab?.loading || false}
            onNavigate={handleNavigate}
            tabId={activeTabId}
          />
        </div>

        {/* Developer Tools Panel */}
        {showDevTools && (
          <div className="relative">
            <div
              className="border-l border-border bg-background"
              style={{ width: `${devToolsWidth}px` }}
            >
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between p-2 border-b bg-muted/30">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActivePanel("network")}
                      className={`px-3 py-1 text-sm rounded ${
                        activePanel === "network"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Network
                    </button>
                    <button
                      onClick={() => setActivePanel("bookmarks")}
                      className={`px-3 py-1 text-sm rounded ${
                        activePanel === "bookmarks"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Bookmarks
                    </button>
                    <button
                      onClick={() => setActivePanel("history")}
                      className={`px-3 py-1 text-sm rounded ${
                        activePanel === "history"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      History
                    </button>
                    <button
                      onClick={() => setActivePanel("settings")}
                      className={`px-3 py-1 text-sm rounded ${
                        activePanel === "settings"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Settings
                    </button>
                    <button
                      onClick={() => setActivePanel("security")}
                      className={`px-3 py-1 text-sm rounded ${
                        activePanel === "security"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Security
                    </button>
                  </div>
                  <button
                    onClick={() => setShowDevTools(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                {activePanel === "network" && (
                  <NetworkPanel currentTabId={activeTabId} />
                )}
                {activePanel === "bookmarks" && (
                  <BookmarksPanel onNavigate={handleNavigate} />
                )}
                {activePanel === "history" && (
                  <HistoryPanel onNavigate={handleNavigate} />
                )}
                {activePanel === "settings" && <SettingsPanel />}
                {activePanel === "security" && (
                  <SecurityPanel
                    securityInfo={
                      currentSecurityInfo || {
                        ...mockSecurityInfo,
                        url: activeTab?.url || "burt://new-tab",
                        protocol: activeTab?.url?.startsWith("burts://")
                          ? "burts"
                          : "burt",
                      }
                    }
                  />
                )}
              </div>
            </div>
            {/* Resize handle for DevTools */}
            <div
              className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize bg-border hover:bg-primary transition-colors"
              onMouseDown={(e) => {
                setIsResizing(true);
                const startX = e.clientX;
                const startWidth = devToolsWidth;

                const handleMouseMove = (e: MouseEvent) => {
                  const diff = startX - e.clientX;
                  const newWidth = Math.max(
                    300,
                    Math.min(1200, startWidth + diff)
                  );
                  setDevToolsWidth(newWidth);
                };

                const handleMouseUp = () => {
                  setIsResizing(false);
                  document.removeEventListener("mousemove", handleMouseMove);
                  document.removeEventListener("mouseup", handleMouseUp);
                };

                document.addEventListener("mousemove", handleMouseMove);
                document.addEventListener("mouseup", handleMouseUp);
              }}
            />
          </div>
        )}

        {/* Standalone Bookmarks Panel */}
        {showBookmarks && !showDevTools && (
          <div className="relative">
            <div
              className="border-l border-border bg-background"
              style={{ width: `${sidebarWidth}px` }}
            >
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between p-2 border-b bg-muted/30">
                  <h3 className="font-semibold text-sm">Bookmarks</h3>
                  <button
                    onClick={() => setShowBookmarks(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                <BookmarksPanel onNavigate={handleNavigate} />
              </div>
            </div>
            {/* Resize handle */}
            <div
              ref={resizeRef}
              className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize bg-border hover:bg-primary transition-colors"
              onMouseDown={(e) => {
                setIsResizing(true);
                const startX = e.clientX;
                const startWidth = sidebarWidth;

                const handleMouseMove = (e: MouseEvent) => {
                  const diff = startX - e.clientX;
                  const newWidth = Math.max(
                    200,
                    Math.min(600, startWidth + diff)
                  );
                  setSidebarWidth(newWidth);
                };

                const handleMouseUp = () => {
                  setIsResizing(false);
                  document.removeEventListener("mousemove", handleMouseMove);
                  document.removeEventListener("mouseup", handleMouseUp);
                };

                document.addEventListener("mousemove", handleMouseMove);
                document.addEventListener("mouseup", handleMouseUp);
              }}
            />
          </div>
        )}

        {/* Standalone History Panel */}
        {showHistory && !showDevTools && (
          <div className="relative">
            <div
              className="border-l border-border bg-background"
              style={{ width: `${sidebarWidth}px` }}
            >
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between p-2 border-b bg-muted/30">
                  <h3 className="font-semibold text-sm">History</h3>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                <HistoryPanel onNavigate={handleNavigate} />
              </div>
            </div>
            {/* Resize handle */}
            <div
              className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize bg-border hover:bg-primary transition-colors"
              onMouseDown={(e) => {
                setIsResizing(true);
                const startX = e.clientX;
                const startWidth = sidebarWidth;

                const handleMouseMove = (e: MouseEvent) => {
                  const diff = startX - e.clientX;
                  const newWidth = Math.max(
                    200,
                    Math.min(600, startWidth + diff)
                  );
                  setSidebarWidth(newWidth);
                };

                const handleMouseUp = () => {
                  setIsResizing(false);
                  document.removeEventListener("mousemove", handleMouseMove);
                  document.removeEventListener("mouseup", handleMouseUp);
                };

                document.addEventListener("mousemove", handleMouseMove);
                document.addEventListener("mouseup", handleMouseUp);
              }}
            />
          </div>
        )}
      </div>

      {/* Standalone Settings Dialog */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border rounded-lg w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
            <SettingsPanel onClose={() => setShowSettings(false)} />
          </div>
        </div>
      )}

      {/* Standalone Security Dialog */}
      {showSecurity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background border rounded-lg w-full max-w-3xl h-full max-h-[80vh] flex flex-col">
            <SecurityPanel
              securityInfo={
                currentSecurityInfo || {
                  ...mockSecurityInfo,
                  url: activeTab?.url || "burt://new-tab",
                  protocol: activeTab?.url?.startsWith("burts://")
                    ? "burts"
                    : "burt",
                }
              }
              onClose={() => setShowSecurity(false)}
            />
          </div>
        </div>
      )}

      {/* Status Bar */}
      <StatusBar
        currentUrl={activeTab?.url || ""}
        isLoading={activeTab?.loading || false}
        connectionStatus="connected"
      />
    </div>
  );
}

export default App;
