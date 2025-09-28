import { useState } from "react";
import { Input } from "./ui/input";
import { Search } from "lucide-react";

interface HomePageProps {
  onNavigate: (url: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const isUrl =
        searchQuery.includes(".") ||
        searchQuery.startsWith("burt://") ||
        searchQuery.startsWith("burts://");

      if (isUrl) {
        const url = searchQuery.startsWith("burt")
          ? searchQuery
          : `burt://${searchQuery}`;
        onNavigate(url);
      } else {
        onNavigate(
          `burt://localhost:3000/search?q=${encodeURIComponent(searchQuery)}`
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-900 dark:via-gray-950 dark:to-black flex flex-col items-center justify-center px-6 py-12">
      {/* Logo/Brand */}
      <div className="mb-10 text-center">
        <h1 className="text-7xl font-extrabold bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent tracking-tight drop-shadow-sm">
          BURT
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400 text-lg">
          Protocol Browser
        </p>
      </div>

      {/* Search Bar */}
      <div className="w-full max-w-xl">
        <form onSubmit={handleSearch}>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors duration-200 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search BURT or type a URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-lg rounded-2xl border border-gray-300 dark:border-gray-700 bg-white/70 dark:bg-gray-800/70 backdrop-blur-md shadow-lg focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30 dark:focus:ring-blue-400/30 transition-all duration-300"
              autoFocus
            />
          </div>
        </form>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center opacity-70">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Built on the BURT Protocol
        </p>
      </div>
    </div>
  );
}
