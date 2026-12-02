import { useState } from "react";
import { useFetcher } from "react-router";
import { noteDraftStatus, type NoteDraftStatus } from "~/modules/lesson-notes";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { CheckCircle2, NotebookPen } from "lucide-react";
import { cn, formatRelativeTime } from "~/lib/utils";
import type { LessonLoaderData } from "./types";

export function LessonNote({ note }: { note: LessonLoaderData["note"] }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const isSaving = fetcher.state !== "idle";
  const error = fetcher.data?.error;
  const [draft, setDraft] = useState(note?.body ?? "");
  const status = noteDraftStatus(draft, note?.body ?? null);

  return (
    <section
      aria-labelledby="lesson-note-heading"
      className="mb-8 overflow-hidden rounded-xl border bg-card shadow-sm transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 has-[textarea[aria-invalid=true]]:border-destructive has-[textarea[aria-invalid=true]]:ring-destructive/20 dark:has-[textarea[aria-invalid=true]]:ring-destructive/40"
    >
      <header className="flex items-center gap-3 border-b bg-muted/40 px-5 py-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <NotebookPen className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="lesson-note-heading" className="text-sm font-semibold">
            Your notes
          </h2>
          <p className="text-xs text-muted-foreground">
            Private to you. Find them again on your Saved page.
          </p>
        </div>
        <NoteSaveState
          isSaving={isSaving}
          unsaved={status.unsaved}
          updatedAt={note?.updatedAt ?? null}
        />
      </header>

      <fetcher.Form method="post">
        <input type="hidden" name="intent" value="save-note" />
        <Textarea
          name="body"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-labelledby="lesson-note-heading"
          aria-describedby="lesson-note-feedback"
          aria-invalid={status.tooLong || Boolean(error)}
          placeholder="Jot down what stood out, questions to come back to, or code to try…"
          className="min-h-36 resize-y rounded-none border-0 bg-transparent px-5 py-4 text-sm leading-relaxed shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <NoteFooter error={error} isSaving={isSaving} status={status} />
      </fetcher.Form>
    </section>
  );
}

function NoteFooter({
  error,
  isSaving,
  status,
}: {
  error: string | undefined;
  isSaving: boolean;
  status: NoteDraftStatus;
}) {
  return (
    <div className="flex items-center gap-3 border-t px-5 py-3">
      <div id="lesson-note-feedback" className="flex min-w-0 flex-col gap-0.5">
        {error ? (
          <span role="alert" className="text-sm text-destructive">
            {error}
          </span>
        ) : null}
        {status.tooLong ? (
          <span className="text-sm text-destructive">
            Your note is {(status.length - status.max).toLocaleString("en")}{" "}
            characters over the limit. Shorten it to save.
          </span>
        ) : null}
        <span
          className={cn(
            "text-xs tabular-nums",
            status.tooLong ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {status.length.toLocaleString("en")} /{" "}
          {status.max.toLocaleString("en")} characters
        </span>
      </div>
      <Button
        type="submit"
        size="sm"
        className="ml-auto"
        disabled={isSaving || !status.canSave}
      >
        {isSaving ? "Saving…" : "Save note"}
      </Button>
    </div>
  );
}

function NoteSaveState({
  isSaving,
  unsaved,
  updatedAt,
}: {
  isSaving: boolean;
  unsaved: boolean;
  updatedAt: string | null;
}) {
  if (isSaving) {
    return <span className="text-xs text-muted-foreground">Saving…</span>;
  }
  if (unsaved) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
        <span className="size-1.5 rounded-full bg-current" />
        Unsaved changes
      </span>
    );
  }
  if (!updatedAt) return null;
  return (
    <span
      suppressHydrationWarning
      className="flex items-center gap-1.5 text-xs text-muted-foreground"
    >
      <CheckCircle2 className="size-3.5 text-green-600 dark:text-green-400" />
      Saved {formatRelativeTime(updatedAt)}
    </span>
  );
}
