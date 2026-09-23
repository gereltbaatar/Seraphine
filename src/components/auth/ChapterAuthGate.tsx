"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { AuthPanel } from "./AuthPanel";

// Blocks a chapter behind sign-in. Rendered by the reader page when the visitor
// isn't authenticated: a modal (shadcn Dialog) holds the shared AuthPanel (left)
// beside a decorative panel (right), matching the design. Dismissing (Esc,
// outside click, or the X) navigates back to the series page rather than
// leaving the locked reader open behind it.
export const ChapterAuthGate = ({
  redirectTo,
  backHref,
}: {
  /** Where to land after a successful login (the chapter itself). */
  redirectTo: string;
  /** Where dismissing sends the user (the series page). */
  backHref: string;
}) => {
  const router = useRouter();

  const close = () => router.push(backHref);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-w-3xl gap-0 overflow-hidden rounded-[2rem] border-0 p-0 shadow-2xl"
      >
        <DialogTitle className="sr-only">Нэвтрэх</DialogTitle>

        <div className="grid md:grid-cols-2">
          {/* Left: the auth form. No onSuccess → AuthPanel navigates to
              `redirectTo` (the chapter) after a successful sign-in. */}
          <div className="flex items-center justify-center px-8 py-12 sm:px-10">
            <AuthPanel redirectTo={redirectTo} />
          </div>

          {/* Right: artwork */}
          <div className="relative hidden min-h-140 md:block">
            <Image
              src="/authDialog.jpg"
              alt=""
              fill
              sizes="384px"
              className="object-cover"
              priority
            />
            {/* Dark scrim so the overlaid text stays legible over any image. */}
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-10 text-white">
              <h2 className="text-3xl font-extrabold leading-[1.15] drop-shadow">
                Read, Feel,
                <br />
                and Escape
              </h2>
              <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-white/90 drop-shadow">
                Нэвтэрч орон дуртай мангаа тасралтгүй уншаарай.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Хаах"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/10 text-neutral-600 transition-colors hover:bg-black/20 md:bg-white/20 md:text-white md:hover:bg-white/30"
        >
          <X size={18} aria-hidden />
        </button>
      </DialogContent>
    </Dialog>
  );
};
