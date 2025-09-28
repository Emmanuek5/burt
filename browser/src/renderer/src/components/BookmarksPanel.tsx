import { useState } from "react";
import {
  useBookmarksStore,
  Bookmark,
  BookmarkFolder,
} from "../stores/bookmarks-store";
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
  Search,
  Star,
  Folder,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  Shield,
  Globe,
  TrendingUp,
} from "lucide-react";
import { cn } from "../lib/utils";

interface BookmarksPanelProps {
  onNavigate: (url: string) => void;
}

export function BookmarksPanel({ onNavigate }: BookmarksPanelProps) {
  const {
    bookmarks,
    folders,
    addBookmark,
    removeBookmark,
    updateBookmark,
    addFolder,
    removeFolder,
    searchBookmarks,
    getBookmarksByFolder,
    getRecentBookmarks,
    getPopularBookmarks,
    getBookmarksCount,
    exportBookmarks,
    importBookmarks,
  } = useBookmarksStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<string | undefined>(
    "default"
  );
  const [isAddingBookmark, setIsAddingBookmark] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);

  const filteredBookmarks = searchQuery
    ? searchBookmarks(searchQuery)
    : selectedFolder
    ? getBookmarksByFolder(selectedFolder)
    : bookmarks;

  const bookmarksCount = getBookmarksCount();

  const handleAddBookmark = (bookmarkData: {
    title: string;
    url: string;
    description?: string;
    tags: string[];
    folderId?: string;
  }) => {
    const protocol = bookmarkData.url.startsWith("burts://") ? "burts" : "burt";
    addBookmark({
      ...bookmarkData,
      protocol,
      tags: bookmarkData.tags || [],
    });
    setIsAddingBookmark(false);
  };

  const handleExportBookmarks = () => {
    const data = exportBookmarks();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `burt-bookmarks-${
      new Date().toISOString().split("T")[0]
    }.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBookmarks = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        importBookmarks(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold">Bookmarks</h3>
          <div className="flex gap-2">
            <Badge variant="outline">{bookmarksCount.burt} BURT</Badge>
            <Badge variant="default">{bookmarksCount.burts} BURTS</Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isAddingBookmark} onOpenChange={setIsAddingBookmark}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Bookmark</DialogTitle>
              </DialogHeader>
              <AddBookmarkForm onSubmit={handleAddBookmark} folders={folders} />
            </DialogContent>
          </Dialog>

          <Button size="sm" variant="outline" onClick={handleExportBookmarks}>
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
              onChange={handleImportBookmarks}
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
            placeholder="Search bookmarks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="flex-1">
        <TabsList className="w-full">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="popular">Popular</TabsTrigger>
          <TabsTrigger value="folders">Folders</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="flex-1">
          <BookmarksList
            bookmarks={filteredBookmarks}
            folders={folders}
            onNavigate={onNavigate}
            onEdit={setEditingBookmark}
            onDelete={removeBookmark}
          />
        </TabsContent>

        <TabsContent value="recent" className="flex-1">
          <BookmarksList
            bookmarks={getRecentBookmarks()}
            folders={folders}
            onNavigate={onNavigate}
            onEdit={setEditingBookmark}
            onDelete={removeBookmark}
          />
        </TabsContent>

        <TabsContent value="popular" className="flex-1">
          <BookmarksList
            bookmarks={getPopularBookmarks()}
            folders={folders}
            onNavigate={onNavigate}
            onEdit={setEditingBookmark}
            onDelete={removeBookmark}
          />
        </TabsContent>

        <TabsContent value="folders" className="flex-1">
          <FoldersView
            folders={folders}
            bookmarks={bookmarks}
            onNavigate={onNavigate}
            onFolderSelect={setSelectedFolder}
            onAddFolder={addFolder}
            onRemoveFolder={removeFolder}
          />
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      {editingBookmark && (
        <Dialog
          open={!!editingBookmark}
          onOpenChange={() => setEditingBookmark(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Bookmark</DialogTitle>
            </DialogHeader>
            <EditBookmarkForm
              bookmark={editingBookmark}
              folders={folders}
              onSubmit={(updates) => {
                updateBookmark(editingBookmark.id, updates);
                setEditingBookmark(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

interface BookmarksListProps {
  bookmarks: Bookmark[];
  folders: BookmarkFolder[];
  onNavigate: (url: string) => void;
  onEdit: (bookmark: Bookmark) => void;
  onDelete: (id: string) => void;
}

function BookmarksList({
  bookmarks,
  folders,
  onNavigate,
  onEdit,
  onDelete,
}: BookmarksListProps) {
  const getFolderName = (folderId?: string) => {
    return folders.find((f) => f.id === folderId)?.name || "Uncategorized";
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-2">
        {bookmarks.map((bookmark) => (
          <ContextMenu key={bookmark.id}>
            <ContextMenuTrigger>
              <div
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors",
                  bookmark.protocol === "burts" &&
                    "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20"
                )}
                onClick={() => onNavigate(bookmark.url)}
              >
                <div className="flex-shrink-0">
                  {bookmark.protocol === "burts" ? (
                    <Shield className="h-4 w-4 text-green-600" />
                  ) : (
                    <Globe className="h-4 w-4 text-blue-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium truncate">{bookmark.title}</h4>
                    <Badge
                      variant={
                        bookmark.protocol === "burts" ? "default" : "secondary"
                      }
                      className="text-xs"
                    >
                      {bookmark.protocol.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {bookmark.url}
                  </p>
                  {bookmark.description && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {bookmark.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{getFolderName(bookmark.folderId)}</span>
                    <span>{formatDate(bookmark.createdAt)}</span>
                    {bookmark.visitCount > 0 && (
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {bookmark.visitCount}
                      </span>
                    )}
                  </div>
                </div>

                {bookmark.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {bookmark.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {bookmark.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{bookmark.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={() => onNavigate(bookmark.url)}>
                Open
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => navigator.clipboard.writeText(bookmark.url)}
              >
                Copy URL
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={() => onEdit(bookmark)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => onDelete(bookmark.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ))}

        {bookmarks.length === 0 && (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <div className="text-center">
              <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No bookmarks found</p>
              <p className="text-sm">Add your first BURT site bookmark!</p>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function AddBookmarkForm({
  onSubmit,
  folders,
}: {
  onSubmit: (data: any) => void;
  folders: BookmarkFolder[];
}) {
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    description: "",
    tags: "",
    folderId: "default",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setFormData({
      title: "",
      url: "",
      description: "",
      tags: "",
      folderId: "default",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Title</label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium">URL</label>
        <Input
          value={formData.url}
          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
          placeholder="burt://example.com or burts://secure.com"
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium">Description (optional)</label>
        <Input
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />
      </div>
      <div>
        <label className="text-sm font-medium">Tags (comma-separated)</label>
        <Input
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          placeholder="development, api, documentation"
        />
      </div>
      <div>
        <label className="text-sm font-medium">Folder</label>
        <select
          value={formData.folderId}
          onChange={(e) =>
            setFormData({ ...formData, folderId: e.target.value })
          }
          className="w-full p-2 border rounded-md"
        >
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" className="w-full">
        Add Bookmark
      </Button>
    </form>
  );
}

function EditBookmarkForm({
  bookmark,
  folders,
  onSubmit,
}: {
  bookmark: Bookmark;
  folders: BookmarkFolder[];
  onSubmit: (updates: Partial<Bookmark>) => void;
}) {
  const [formData, setFormData] = useState({
    title: bookmark.title,
    url: bookmark.url,
    description: bookmark.description || "",
    tags: bookmark.tags.join(", "),
    folderId: bookmark.folderId || "default",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Title</label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium">URL</label>
        <Input
          value={formData.url}
          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium">Description</label>
        <Input
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />
      </div>
      <div>
        <label className="text-sm font-medium">Tags (comma-separated)</label>
        <Input
          value={formData.tags}
          onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
        />
      </div>
      <div>
        <label className="text-sm font-medium">Folder</label>
        <select
          value={formData.folderId}
          onChange={(e) =>
            setFormData({ ...formData, folderId: e.target.value })
          }
          className="w-full p-2 border rounded-md"
        >
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" className="w-full">
        Update Bookmark
      </Button>
    </form>
  );
}

function FoldersView({
  folders,
  bookmarks,
  onFolderSelect,
}: {
  folders: BookmarkFolder[];
  bookmarks: Bookmark[];
  onNavigate: (url: string) => void;
  onFolderSelect: (folderId: string) => void;
  onAddFolder: (folder: Omit<BookmarkFolder, "id" | "createdAt">) => void;
  onRemoveFolder: (id: string) => void;
}) {
  const getBookmarkCount = (folderId: string) => {
    return bookmarks.filter((b) => b.folderId === folderId).length;
  };

  return (
    <div className="p-4 space-y-2">
      {folders.map((folder) => (
        <div
          key={folder.id}
          className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
          onClick={() => onFolderSelect(folder.id)}
        >
          <Folder className="h-4 w-4" style={{ color: folder.color }} />
          <div className="flex-1">
            <span className="font-medium">{folder.name}</span>
            <div className="text-sm text-muted-foreground">
              {getBookmarkCount(folder.id)} bookmarks
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
