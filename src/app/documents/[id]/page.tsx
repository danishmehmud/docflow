"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { DocEditor } from "@/features/editor/editor";
import { ShareDialog } from "@/features/sharing/share-dialog";
import { ImportDialog } from "@/features/upload/import-dialog";
import type { DocumentInfo } from "@/types";
import { toast } from "sonner";
import { emit, DOCUMENTS_CHANGED } from "@/lib/events";
import { Check, Loader2 } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useCurrentUser();
  const [doc, setDoc] = useState<DocumentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const saveTimeout = useRef<ReturnType<typeof setTimeout>>(null);

  const fetchDocument = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDoc(data);
      setTitle(data.title);
    } catch {
      toast.error("Failed to load document");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/documents/${id}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!cancelled) {
          setDoc(data);
          setTitle(data.title);
        }
      } catch {
        if (!cancelled) toast.error("Failed to load document");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // Determine permission for current user
  const permission = (() => {
    if (!doc || !currentUser) return "view";
    if (doc.ownerId === currentUser.id) return "edit";
    const share = doc.shares?.find((s) => s.userId === currentUser.id);
    return share?.permission ?? "view";
  })();

  const canEdit = permission === "edit";

  const saveDocument = useCallback(
    async (updates: { title?: string; content?: unknown }) => {
      setSaving(true);
      try {
        const res = await fetch(`/api/documents/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error();
        // If title changed, refresh sidebar
        if (updates.title) emit(DOCUMENTS_CHANGED);
      } catch {
        toast.error("Failed to save");
      } finally {
        setSaving(false);
      }
    },
    [id]
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canEdit) return;
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      if (newTitle.trim()) saveDocument({ title: newTitle });
    }, 500);
  };

  const handleContentSave = useCallback(
    (content: unknown) => {
      saveDocument({ content });
    },
    [saveDocument]
  );

  const handleImported = useCallback(async () => {
    await fetchDocument();
    setEditorKey((k) => k + 1);
  }, [fetchDocument]);

  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : !doc ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">Document not found</p>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 px-6 py-3 border-b">
              <input
                value={title}
                onChange={handleTitleChange}
                readOnly={!canEdit}
                className={`text-lg font-medium bg-transparent outline-none flex-1 min-w-0 ${
                  !canEdit ? "cursor-default" : ""
                }`}
                placeholder="Untitled Document"
              />
              <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
                {!canEdit ? (
                  <span className="text-xs bg-muted px-2 py-0.5 rounded">
                    View only
                  </span>
                ) : saving ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    Saved
                  </span>
                )}
              </div>
              {canEdit && (
                <ImportDialog
                  documentId={doc.id}
                  ownerId={doc.ownerId}
                  onImported={handleImported}
                />
              )}
              <ShareDialog
                documentId={doc.id}
                ownerId={doc.ownerId}
                shares={doc.shares ?? []}
                onSharesChange={fetchDocument}
              />
            </header>
            <DocEditor
              key={editorKey}
              content={doc.content}
              onSave={handleContentSave}
              editable={canEdit}
            />
          </>
        )}
      </main>
    </div>
  );
}
