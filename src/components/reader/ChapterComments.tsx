"use client";

import { Send, Trash2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import {
  addComment,
  getComments,
  getServerSnapshot,
  getSnapshot,
  removeComment,
  subscribe,
} from "@/lib/comments";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

// Chapter comments. Posted comments live in localStorage and are attributed to
// "You" (no accounts yet), so each can be deleted.
export const ChapterComments = ({ chapterId }: { chapterId: string }) => {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const comments = getComments(store, chapterId);
  const [text, setText] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    addComment(chapterId, "Та", trimmed);
    setText("");
  };

  return (
    <section
      aria-labelledby="comments-heading"
      className="mt-10 border-t border-neutral-200 pt-8 dark:border-neutral-800"
    >
      <h2
        id="comments-heading"
        className="mb-4 text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100"
      >
        Сэтгэгдэл <span className="text-brand">{comments.length}</span>
      </h2>

      <form onSubmit={submit} className="mb-8">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Энэ бүлгийн талаар бодлоо хуваалцаарай…"
          aria-label="Сэтгэгдэл бичих"
          className="w-full resize-none rounded-xl border border-neutral-300 bg-white p-3 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-brand dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500"
        />
        <div className="mt-2 flex justify-end">
          <button
            type="submit"
            disabled={!text.trim()}
            className="flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Send size={15} aria-hidden />
            Илгээх
          </button>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Хамгийн түрүүнд сэтгэгдэл бичээрэй.
        </p>
      ) : (
        <ul className="flex flex-col gap-5">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-neutral-900">
                {c.author.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {c.author}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {formatDate(c.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeComment(c.id)}
                    aria-label="Сэтгэгдэл устгах"
                    className="ml-auto text-neutral-400 transition-colors hover:text-red-500"
                  >
                    <Trash2 size={15} aria-hidden />
                  </button>
                </div>
                <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-200">
                  {c.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
