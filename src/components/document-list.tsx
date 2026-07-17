"use client";

import { useEffect, useState, useCallback } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { on, DOCUMENTS_CHANGED } from "@/lib/events";
import { ConfirmDialog } from "@/components/confirm-dialog";
import type { DocumentInfo } from "@/types";
import { FileText, Trash2, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";

export function DocumentList() {
  const { currentUser } = useCurrentUser();
  const [owned, setOwned] = useState<DocumentInfo[]>([]);
  const [shared, setShared] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const params = useParams();
  const activeId = params?.id as string | undefined;

  const fetchDocuments = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/documents?userId=${currentUser.id}`);
      const data = await res.json();
      setOwned(data.owned ?? []);
      setShared(data.shared ?? []);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  // Initial load
  useEffect(() => {
    if (!currentUser) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/documents?userId=${currentUser.id}`);
        const data = await res.json();
        if (!cancelled) {
          setOwned(data.owned ?? []);
          setShared(data.shared ?? []);
        }
      } catch {
        if (!cancelled) toast.error("Failed to load documents");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [currentUser]);

  // Listen for document changes
  useEffect(() => {
    return on(DOCUMENTS_CHANGED, () => {
      fetchDocuments();
    });
  }, [fetchDocuments]);

  const createDocument = async () => {
    if (!currentUser) return;
    setCreating(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerId: currentUser.id }),
      });
      const doc = await res.json();
      toast.success("Document created");
      await fetchDocuments();
      router.push(`/documents/${doc.id}`);
    } catch {
      toast.error("Failed to create document");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    setDeleteTarget(docId);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/documents/${deleteTarget}`, { method: "DELETE" });
      toast.success("Document deleted");
      if (activeId === deleteTarget) router.push("/");
      await fetchDocuments();
    } catch {
      toast.error("Failed to delete document");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const deleteTargetTitle = owned.find((d) => d.id === deleteTarget)?.title ?? "this document";

  return (
    <>
      <div className="flex flex-col gap-1">
        <Button
          onClick={createDocument}
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2 mb-2"
          disabled={creating}
        >
          {creating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          New Document
        </Button>

        {loading && owned.length === 0 && shared.length === 0 && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        )}

        {!loading && owned.length === 0 && shared.length === 0 && (
          <div className="text-center py-8 px-2">
            <FileText className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">No documents yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Create one or upload a file to get started
            </p>
          </div>
        )}

        {owned.length > 0 && (
          <>
            <p className="text-xs font-medium text-muted-foreground px-2 pt-2 uppercase tracking-wider">
              My Documents
            </p>
            {owned.map((doc) => (
              <button
                key={doc.id}
                onClick={() => router.push(`/documents/${doc.id}`)}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-accent group w-full transition-colors ${
                  activeId === doc.id ? "bg-accent font-medium" : ""
                }`}
              >
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate flex-1">{doc.title}</span>
                <Trash2
                  className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive shrink-0 transition-opacity"
                  onClick={(e) => handleDeleteClick(e, doc.id)}
                />
              </button>
            ))}
          </>
        )}

        {shared.length > 0 && (
          <>
            <p className="text-xs font-medium text-muted-foreground px-2 pt-4 uppercase tracking-wider">
              Shared with me
            </p>
            {shared.map((doc) => (
              <button
                key={doc.id}
                onClick={() => router.push(`/documents/${doc.id}`)}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-accent w-full transition-colors ${
                  activeId === doc.id ? "bg-accent font-medium" : ""
                }`}
              >
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate flex-1">{doc.title}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {doc.owner.name}
                </span>
              </button>
            ))}
          </>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Document"
        description={`Are you sure you want to delete "${deleteTargetTitle}"? This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </>
  );
}
