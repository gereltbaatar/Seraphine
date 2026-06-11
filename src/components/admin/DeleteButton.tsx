"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type SimpleResult = { ok: true } | { ok: false; error: string };

// Confirm-then-delete button. Opens an alert dialog; on confirm runs `action`,
// toasts the outcome, and (on success) navigates to `redirectTo` or refreshes.
export const DeleteButton = ({
  action,
  title,
  description,
  redirectTo,
  variant = "icon",
}: {
  action: () => Promise<SimpleResult>;
  title: string;
  description: string;
  /** Where to go after a successful delete; refreshes in place if omitted. */
  redirectTo?: string;
  variant?: "icon" | "full";
}) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const confirm = () => {
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success("Устгагдлаа.");
        if (redirectTo) router.push(redirectTo);
        else router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        disabled={pending}
        className={
          variant === "full"
            ? "inline-flex items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            : "flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        }
        aria-label="Устгах"
      >
        <Trash2 size={variant === "full" ? 16 : 18} aria-hidden />
        {variant === "full" && "Устгах"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Болих</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirm}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            Устгах
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
