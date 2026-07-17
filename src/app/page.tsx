import { Sidebar } from "@/components/sidebar";
import { FileText } from "lucide-react";

export default function Home() {
  return (
    <div className="flex h-full">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center bg-muted/10">
        <div className="text-center text-muted-foreground max-w-sm">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/40" />
          <h2 className="text-xl font-medium mb-2 text-foreground">
            Welcome to DocFlow
          </h2>
          <p className="text-sm leading-relaxed">
            Create a new document, upload a file, or select an existing document
            from the sidebar to get started.
          </p>
        </div>
      </main>
    </div>
  );
}
