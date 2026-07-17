"use client";

import { useState, useMemo } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Share2, UserPlus, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { emit, DOCUMENTS_CHANGED } from "@/lib/events";
import type { DocumentShareInfo, Permission } from "@/types";

interface ShareDialogProps {
  documentId: string;
  ownerId: string;
  shares: DocumentShareInfo[];
  onSharesChange: () => void;
}

export function ShareDialog({
  documentId,
  ownerId,
  shares,
  onSharesChange,
}: ShareDialogProps) {
  const { users, currentUser } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const [sharingUserId, setSharingUserId] = useState<string | null>(null);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);

  const availableUsers = useMemo(() => {
    const sharedUserIds = new Set(shares.map((s) => s.userId));
    return users.filter((u) => u.id !== ownerId && !sharedUserIds.has(u.id));
  }, [users, ownerId, shares]);

  const isOwner = currentUser?.id === ownerId;

  const shareWith = async (userId: string, permission: Permission = "edit") => {
    setSharingUserId(userId);
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, permission }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to share");
      }
      toast.success("Document shared");
      emit(DOCUMENTS_CHANGED);
      onSharesChange();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to share");
    } finally {
      setSharingUserId(null);
    }
  };

  const updatePermission = async (userId: string, permission: Permission) => {
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, permission }),
      });
      if (!res.ok) throw new Error();
      toast.success("Permission updated");
      onSharesChange();
    } catch {
      toast.error("Failed to update permission");
    }
  };

  const removeShare = async (userId: string) => {
    setRemovingUserId(userId);
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error();
      toast.success("Access removed");
      emit(DOCUMENTS_CHANGED);
      onSharesChange();
    } catch {
      toast.error("Failed to remove access");
    } finally {
      setRemovingUserId(null);
    }
  };

  const initials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Share2 className="h-4 w-4 mr-1" />
        Share
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Document</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              People with access
            </p>

            {/* Owner */}
            <div className="flex items-center gap-3 py-1.5">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {initials(
                    users.find((u) => u.id === ownerId)?.name ?? "?"
                  )}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {users.find((u) => u.id === ownerId)?.name ?? "Unknown"}
                </p>
              </div>
              <Badge variant="secondary">Owner</Badge>
            </div>

            {/* Shared users */}
            {shares.map((share) => (
              <div key={share.id} className="flex items-center gap-3 py-1.5">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">
                    {initials(share.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {share.user.name}
                  </p>
                </div>
                {isOwner ? (
                  <select
                    value={share.permission}
                    onChange={(e) =>
                      updatePermission(
                        share.userId,
                        e.target.value as Permission
                      )
                    }
                    className="text-xs border rounded px-2 py-1 bg-background"
                  >
                    <option value="edit">Can edit</option>
                    <option value="view">Can view</option>
                  </select>
                ) : (
                  <Badge variant="outline">
                    {share.permission === "edit" ? "Can edit" : "Can view"}
                  </Badge>
                )}
                {isOwner && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={() => removeShare(share.userId)}
                    disabled={removingUserId === share.userId}
                  >
                    {removingUserId === share.userId ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-3.5 w-3.5" />
                    )}
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Add people */}
          {isOwner && availableUsers.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Add people
              </p>
              {availableUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 py-1.5"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => shareWith(user.id)}
                    disabled={sharingUserId === user.id}
                  >
                    {sharingUserId === user.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UserPlus className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {isOwner && availableUsers.length === 0 && shares.length > 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">
              Shared with all users
            </p>
          )}

          {!isOwner && (
            <p className="text-sm text-muted-foreground text-center py-2">
              Only the document owner can manage sharing
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
