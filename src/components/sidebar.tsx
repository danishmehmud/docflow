"use client";

import { UserSwitcher } from "@/components/user-switcher";
import { DocumentList } from "@/components/document-list";
import { UploadDialog } from "@/features/upload/upload-dialog";
import { Separator } from "@/components/ui/separator";
import { FileText } from "lucide-react";

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-muted/30 flex flex-col h-full">
      <div className="p-4">
        <h1 className="text-lg font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5" />
          DocFlow
        </h1>
      </div>
      <Separator />
      <div className="flex-1 overflow-y-auto p-3">
        <DocumentList />
      </div>
      <Separator />
      <div className="p-3 space-y-1">
        <UploadDialog />
        <UserSwitcher />
      </div>
    </aside>
  );
}
