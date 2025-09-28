import { useState } from "react";
import { useNetworkStore, NetworkRequest } from "../stores/network-store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Search,
  Trash2,
  Clock,
  AlertCircle,
  CheckCircle,
  Eye,
  X,
} from "lucide-react";
import { cn } from "../lib/utils";

interface NetworkPanelProps {
  currentTabId: string;
}

export function NetworkPanel({ currentTabId }: NetworkPanelProps) {
  const { requests, clearRequests, getRequestsByTab } = useNetworkStore();
  const [filter, setFilter] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<NetworkRequest | null>(
    null
  );
  const [showAll, setShowAll] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const filteredRequests = (
    showAll ? requests : getRequestsByTab(currentTabId)
  ).filter(
    (req) =>
      req.url.toLowerCase().includes(filter.toLowerCase()) ||
      req.method.toLowerCase().includes(filter.toLowerCase())
  );

  const getStatusColor = (status?: number, error?: string) => {
    if (error) return "destructive";
    if (!status) return "secondary";
    if (status >= 200 && status < 300) return "default";
    if (status >= 300 && status < 400) return "secondary";
    if (status >= 400) return "destructive";
    return "secondary";
  };

  return (
    <div className="flex h-full bg-background overflow-hidden">
      {/* Main Panel */}
      <div
        className={cn(
          "flex flex-col border-r transition-all duration-200",
          showDetails ? "basis-1/2 min-w-[320px]" : "flex-1"
        )}
      >
        {/* Header */}
        <div className="flex flex-wrap gap-2 items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">Network</h3>
            <Badge variant="outline">{filteredRequests.length} requests</Badge>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter requests..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="pl-8 w-48 sm:w-64"
              />
            </div>
            <Button
              variant={showAll ? "default" : "outline"}
              size="sm"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Current Tab" : "All Tabs"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearRequests}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Requests Table */}
        <ScrollArea className="flex-1">
          <div className="overflow-x-auto">
            <Table className="min-w-[600px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Status</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="w-96">URL</TableHead>
                  <TableHead className="hidden md:table-cell w-24">
                    Protocol
                  </TableHead>
                  <TableHead className="hidden sm:table-cell w-24">
                    Time
                  </TableHead>
                  <TableHead className="hidden md:table-cell w-24">
                    Duration
                  </TableHead>
                  <TableHead className="hidden md:table-cell w-24">
                    Size
                  </TableHead>
                  <TableHead className="w-16">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow
                    key={request.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted/50",
                      request.error && "bg-destructive/5",
                      selectedRequest?.id === request.id && "bg-muted"
                    )}
                    onClick={() => {
                      setSelectedRequest(request);
                      setShowDetails(true);
                    }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {request.error ? (
                          <AlertCircle className="h-4 w-4 text-destructive" />
                        ) : request.status ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <Clock className="h-4 w-4 text-yellow-600" />
                        )}
                        <Badge
                          variant={getStatusColor(
                            request.status,
                            request.error
                          )}
                        >
                          {request.error ? "ERR" : request.status || "..."}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{request.method}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm truncate max-w-96">
                      {request.url}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge
                        variant={
                          request.protocol === "burts" ? "default" : "secondary"
                        }
                      >
                        {request.protocol.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                      {formatTime(request.startedAt)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {formatDuration(request.durationMs)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {formatSize(request.contentLength)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRequest(request);
                          setShowDetails(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredRequests.length === 0 && (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              No network requests to display
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Details Panel */}
      {showDetails && selectedRequest && (
        <div className="flex flex-col basis-1/2 min-w-[320px] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold">Request Details</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDetails(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto p-4">
            <RequestDetails request={selectedRequest} />
          </div>
        </div>
      )}
    </div>
  );
}

function RequestDetails({ request }: { request: NetworkRequest }) {
  return (
    <Tabs defaultValue="general" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="request">Request</TabsTrigger>
        <TabsTrigger value="response">Response</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Request Information</h4>
            <div className="space-y-1 text-sm">
              <div>
                <strong>URL:</strong> {request.url}
              </div>
              <div>
                <strong>Method:</strong> {request.method}
              </div>
              <div>
                <strong>Protocol:</strong> {request.protocol.toUpperCase()}
              </div>
              <div>
                <strong>Status:</strong> {request.status || "Pending"}
              </div>
              {request.statusText && (
                <div>
                  <strong>Status Text:</strong> {request.statusText}
                </div>
              )}
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Timing</h4>
            <div className="space-y-1 text-sm">
              <div>
                <strong>Started:</strong> {formatTime(request.startedAt)}
              </div>
              {request.endedAt && (
                <div>
                  <strong>Ended:</strong> {formatTime(request.endedAt)}
                </div>
              )}
              <div>
                <strong>Duration:</strong> {formatDuration(request.durationMs)}
              </div>
              <div>
                <strong>Size:</strong> {formatSize(request.contentLength)}
              </div>
            </div>
          </div>
        </div>
        {request.error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded">
            <h4 className="font-semibold text-destructive mb-2">Error</h4>
            <pre className="text-sm text-destructive whitespace-pre-wrap">
              {request.error}
            </pre>
          </div>
        )}
      </TabsContent>

      <TabsContent value="headers">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Request Headers</h4>
            <ScrollArea className="h-64 border rounded p-2">
              {request.requestHeaders ? (
                <pre className="text-sm">
                  {JSON.stringify(request.requestHeaders, null, 2)}
                </pre>
              ) : (
                <div className="text-muted-foreground">No request headers</div>
              )}
            </ScrollArea>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Response Headers</h4>
            <ScrollArea className="h-64 border rounded p-2">
              {request.responseHeaders ? (
                <pre className="text-sm">
                  {JSON.stringify(request.responseHeaders, null, 2)}
                </pre>
              ) : (
                <div className="text-muted-foreground">No response headers</div>
              )}
            </ScrollArea>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="request">
        <div>
          <h4 className="font-semibold mb-2">Request Body</h4>
          <ScrollArea className="h-64 border rounded p-4">
            {request.requestBody ? (
              <pre className="text-sm whitespace-pre-wrap">
                {typeof request.requestBody === "string"
                  ? request.requestBody
                  : JSON.stringify(request.requestBody, null, 2)}
              </pre>
            ) : (
              <div className="text-muted-foreground">No request body</div>
            )}
          </ScrollArea>
        </div>
      </TabsContent>

      <TabsContent value="response">
        <div>
          <h4 className="font-semibold mb-2">Response Body</h4>
          <ScrollArea className="h-64 border rounded p-4">
            {request.responseBody ? (
              <pre className="text-sm whitespace-pre-wrap">
                {typeof request.responseBody === "string"
                  ? request.responseBody
                  : JSON.stringify(request.responseBody, null, 2)}
              </pre>
            ) : (
              <div className="text-muted-foreground">No response body</div>
            )}
          </ScrollArea>
        </div>
      </TabsContent>
    </Tabs>
  );
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString();
}

function formatDuration(durationMs?: number) {
  if (!durationMs) return "-";
  if (durationMs < 1000) return `${durationMs}ms`;
  return `${(durationMs / 1000).toFixed(2)}s`;
}

function formatSize(bytes?: number) {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}
