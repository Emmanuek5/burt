import { useState } from "react";
import { Button } from "./ui/button";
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
  Shield,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  Globe,
  Key,
  FileText,
  Users,
} from "lucide-react";
import { cn } from "../lib/utils";

interface CertificateInfo {
  subject: {
    commonName: string;
    organization?: string;
    organizationalUnit?: string;
    locality?: string;
    state?: string;
    country?: string;
  };
  issuer: {
    commonName: string;
    organization?: string;
    organizationalUnit?: string;
    locality?: string;
    state?: string;
    country?: string;
  };
  validity: {
    notBefore: string;
    notAfter: string;
  };
  fingerprint: {
    sha1: string;
    sha256: string;
  };
  keyInfo: {
    algorithm: string;
    keySize: number;
  };
  extensions: {
    keyUsage?: string[];
    extKeyUsage?: string[];
    subjectAltName?: string[];
    basicConstraints?: string;
    authorityKeyIdentifier?: string;
    subjectKeyIdentifier?: string;
  };
  version: number;
  serialNumber: string;
  signatureAlgorithm: string;
}

interface SecurityInfo {
  url: string;
  protocol: "burt" | "burts";
  isSecure: boolean;
  connectionInfo?: {
    cipher: string;
    protocol: string;
    keyExchange: string;
    keyExchangeGroup?: string;
    mac?: string;
  };
  certificate?: CertificateInfo;
  securityState: "secure" | "insecure" | "warning" | "unknown";
  securityDetails: string[];
  warnings: string[];
  errors: string[];
}

interface SecurityPanelProps {
  securityInfo: SecurityInfo;
  onClose?: () => void;
}

export function SecurityPanel({ securityInfo, onClose }: SecurityPanelProps) {
  const [selectedTab, setSelectedTab] = useState("overview");

  const getSecurityIcon = () => {
    switch (securityInfo.securityState) {
      case "secure":
        return <Shield className="h-5 w-5 text-green-600" />;
      case "insecure":
        return <Unlock className="h-5 w-5 text-red-600" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <Globe className="h-5 w-5 text-gray-600" />;
    }
  };

  const getSecurityBadgeVariant = () => {
    switch (securityInfo.securityState) {
      case "secure":
        return "default";
      case "insecure":
        return "destructive";
      case "warning":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getSecurityTitle = () => {
    switch (securityInfo.securityState) {
      case "secure":
        return "Secure Connection";
      case "insecure":
        return "Insecure Connection";
      case "warning":
        return "Connection Warning";
      default:
        return "Unknown Security State";
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          {getSecurityIcon()}
          <div>
            <h2 className="text-lg font-semibold">{getSecurityTitle()}</h2>
            <p className="text-sm text-muted-foreground truncate max-w-96">
              {securityInfo.url}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getSecurityBadgeVariant()}>
            {securityInfo.protocol.toUpperCase()}
          </Badge>
          {onClose && (
            <Button size="sm" variant="ghost" onClick={onClose}>
              ✕
            </Button>
          )}
        </div>
      </div>

      <Tabs
        value={selectedTab}
        onValueChange={setSelectedTab}
        className="flex-1"
      >
        <TabsList className="w-full">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="certificate">Certificate</TabsTrigger>
          <TabsTrigger value="connection">Connection</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex-1">
          <SecurityOverview securityInfo={securityInfo} />
        </TabsContent>

        <TabsContent value="certificate" className="flex-1">
          <CertificateViewer certificate={securityInfo.certificate} />
        </TabsContent>

        <TabsContent value="connection" className="flex-1">
          <ConnectionDetails connectionInfo={securityInfo.connectionInfo} />
        </TabsContent>

        <TabsContent value="permissions" className="flex-1">
          <PermissionsPanel url={securityInfo.url} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SecurityOverview({ securityInfo }: { securityInfo: SecurityInfo }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        {/* Security Status */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Security Status</h3>

          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center gap-3 p-4 rounded-lg border bg-card">
              <div className="flex-shrink-0">
                {securityInfo.isSecure ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-600" />
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-medium">
                  {securityInfo.isSecure
                    ? "Secure Connection"
                    : "Insecure Connection"}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {securityInfo.isSecure
                    ? "Your connection to this site is encrypted and secure."
                    : "Your connection to this site is not secure."}
                </p>
              </div>
            </div>

            {securityInfo.protocol === "burts" && (
              <div className="flex items-center gap-3 p-4 rounded-lg border bg-green-50/50 border-green-200 dark:bg-green-950/20 dark:border-green-800">
                <Shield className="h-6 w-6 text-green-600" />
                <div className="flex-1">
                  <h4 className="font-medium text-green-900 dark:text-green-100">
                    BURTS Protocol
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Enhanced security with the BURT Secure protocol.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Security Details */}
        {securityInfo.securityDetails.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Security Details</h3>
            <div className="space-y-2">
              {securityInfo.securityDetails.map((detail, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Warnings */}
        {securityInfo.warnings.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-yellow-600">Warnings</h3>
            <div className="space-y-2">
              {securityInfo.warnings.map((warning, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 flex-shrink-0" />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Errors */}
        {securityInfo.errors.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-red-600">
              Security Errors
            </h3>
            <div className="space-y-2">
              {securityInfo.errors.map((error, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function CertificateViewer({ certificate }: { certificate?: CertificateInfo }) {
  if (!certificate) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div className="text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No certificate information available</p>
          <p className="text-sm">This connection may not use SSL/TLS.</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const isExpired = () => {
    return new Date(certificate.validity.notAfter) < new Date();
  };

  const isNotYetValid = () => {
    return new Date(certificate.validity.notBefore) > new Date();
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        {/* Certificate Status */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Certificate Status</h3>
          <div className="flex items-center gap-3 p-4 rounded-lg border bg-card">
            <div className="flex-shrink-0">
              {isExpired() || isNotYetValid() ? (
                <XCircle className="h-6 w-6 text-red-600" />
              ) : (
                <CheckCircle className="h-6 w-6 text-green-600" />
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-medium">
                {isExpired()
                  ? "Certificate Expired"
                  : isNotYetValid()
                  ? "Certificate Not Yet Valid"
                  : "Certificate Valid"}
              </h4>
              <p className="text-sm text-muted-foreground">
                Valid from {formatDate(certificate.validity.notBefore)} to{" "}
                {formatDate(certificate.validity.notAfter)}
              </p>
            </div>
          </div>
        </div>

        {/* Subject Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Subject</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Common Name:</span>
              <span className="col-span-2">
                {certificate.subject.commonName}
              </span>
            </div>
            {certificate.subject.organization && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Organization:</span>
                <span className="col-span-2">
                  {certificate.subject.organization}
                </span>
              </div>
            )}
            {certificate.subject.organizationalUnit && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Organizational Unit:</span>
                <span className="col-span-2">
                  {certificate.subject.organizationalUnit}
                </span>
              </div>
            )}
            {certificate.subject.locality && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Locality:</span>
                <span className="col-span-2">
                  {certificate.subject.locality}
                </span>
              </div>
            )}
            {certificate.subject.state && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">State:</span>
                <span className="col-span-2">{certificate.subject.state}</span>
              </div>
            )}
            {certificate.subject.country && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Country:</span>
                <span className="col-span-2">
                  {certificate.subject.country}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Issuer Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Issuer</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Common Name:</span>
              <span className="col-span-2">
                {certificate.issuer.commonName}
              </span>
            </div>
            {certificate.issuer.organization && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Organization:</span>
                <span className="col-span-2">
                  {certificate.issuer.organization}
                </span>
              </div>
            )}
            {certificate.issuer.organizationalUnit && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Organizational Unit:</span>
                <span className="col-span-2">
                  {certificate.issuer.organizationalUnit}
                </span>
              </div>
            )}
            {certificate.issuer.country && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Country:</span>
                <span className="col-span-2">{certificate.issuer.country}</span>
              </div>
            )}
          </div>
        </div>

        {/* Technical Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Technical Details</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Version:</span>
              <span className="col-span-2">v{certificate.version}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Serial Number:</span>
              <span className="col-span-2 font-mono">
                {certificate.serialNumber}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Signature Algorithm:</span>
              <span className="col-span-2">
                {certificate.signatureAlgorithm}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Key Algorithm:</span>
              <span className="col-span-2">
                {certificate.keyInfo.algorithm}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Key Size:</span>
              <span className="col-span-2">
                {certificate.keyInfo.keySize} bits
              </span>
            </div>
          </div>
        </div>

        {/* Fingerprints */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Fingerprints</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">SHA-1:</span>
              <span className="col-span-2 font-mono break-all">
                {certificate.fingerprint.sha1}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">SHA-256:</span>
              <span className="col-span-2 font-mono break-all">
                {certificate.fingerprint.sha256}
              </span>
            </div>
          </div>
        </div>

        {/* Extensions */}
        {certificate.extensions &&
          Object.keys(certificate.extensions).length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Extensions</h3>
              <div className="space-y-2 text-sm">
                {certificate.extensions.keyUsage && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-medium">Key Usage:</span>
                    <span className="col-span-2">
                      {certificate.extensions.keyUsage.join(", ")}
                    </span>
                  </div>
                )}
                {certificate.extensions.extKeyUsage && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-medium">Extended Key Usage:</span>
                    <span className="col-span-2">
                      {certificate.extensions.extKeyUsage.join(", ")}
                    </span>
                  </div>
                )}
                {certificate.extensions.subjectAltName && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-medium">Subject Alt Names:</span>
                    <span className="col-span-2">
                      {certificate.extensions.subjectAltName.join(", ")}
                    </span>
                  </div>
                )}
                {certificate.extensions.basicConstraints && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-medium">Basic Constraints:</span>
                    <span className="col-span-2">
                      {certificate.extensions.basicConstraints}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
      </div>
    </ScrollArea>
  );
}

function ConnectionDetails({
  connectionInfo,
}: {
  connectionInfo?: SecurityInfo["connectionInfo"];
}) {
  if (!connectionInfo) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div className="text-center">
          <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No connection information available</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Connection Details</h3>
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Protocol:</span>
              <span className="col-span-2">{connectionInfo.protocol}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Cipher Suite:</span>
              <span className="col-span-2">{connectionInfo.cipher}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <span className="font-medium">Key Exchange:</span>
              <span className="col-span-2">{connectionInfo.keyExchange}</span>
            </div>
            {connectionInfo.keyExchangeGroup && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">Key Exchange Group:</span>
                <span className="col-span-2">
                  {connectionInfo.keyExchangeGroup}
                </span>
              </div>
            )}
            {connectionInfo.mac && (
              <div className="grid grid-cols-3 gap-2">
                <span className="font-medium">MAC:</span>
                <span className="col-span-2">{connectionInfo.mac}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function PermissionsPanel({ url }: { url: string }) {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Site Permissions</h3>
          <p className="text-sm text-muted-foreground">
            Manage permissions for {new URL(url).hostname}
          </p>

          <div className="space-y-4">
            {[
              { name: "Notifications", icon: Bell, enabled: true },
              { name: "Camera", icon: Eye, enabled: false },
              { name: "Microphone", icon: Mic, enabled: false },
              { name: "Location", icon: MapPin, enabled: false },
              { name: "Storage", icon: HardDrive, enabled: true },
            ].map((permission) => (
              <div
                key={permission.name}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <permission.icon className="h-4 w-4" />
                  <span className="font-medium">{permission.name}</span>
                </div>
                <Badge variant={permission.enabled ? "default" : "secondary"}>
                  {permission.enabled ? "Allowed" : "Blocked"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

// Mock security information for demonstration
export const mockSecurityInfo: SecurityInfo = {
  url: "burts://secure.example.com",
  protocol: "burts",
  isSecure: true,
  securityState: "secure",
  securityDetails: [
    "Connection is encrypted using BURTS protocol",
    "Certificate is valid and trusted",
    "No security warnings detected",
  ],
  warnings: [],
  errors: [],
  connectionInfo: {
    cipher: "ECDHE-RSA-AES256-GCM-SHA384",
    protocol: "TLS 1.3",
    keyExchange: "ECDHE_RSA",
    keyExchangeGroup: "P-256",
    mac: "AEAD",
  },
  certificate: {
    subject: {
      commonName: "secure.example.com",
      organization: "Example Corp",
      organizationalUnit: "IT Department",
      locality: "San Francisco",
      state: "California",
      country: "US",
    },
    issuer: {
      commonName: "Example CA",
      organization: "Example Certificate Authority",
      country: "US",
    },
    validity: {
      notBefore: "2024-01-01T00:00:00Z",
      notAfter: "2025-01-01T00:00:00Z",
    },
    fingerprint: {
      sha1: "AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD",
      sha256:
        "AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB",
    },
    keyInfo: {
      algorithm: "RSA",
      keySize: 2048,
    },
    extensions: {
      keyUsage: ["Digital Signature", "Key Encipherment"],
      extKeyUsage: ["Server Authentication"],
      subjectAltName: ["DNS:secure.example.com", "DNS:www.secure.example.com"],
      basicConstraints: "CA:FALSE",
    },
    version: 3,
    serialNumber: "01:23:45:67:89:AB:CD:EF",
    signatureAlgorithm: "SHA256withRSA",
  },
};

// Missing imports for the PermissionsPanel
import { Bell, Mic, MapPin, HardDrive } from "lucide-react";
