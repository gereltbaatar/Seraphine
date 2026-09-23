"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { FacebookIcon } from "@/components/svg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithEmail, signUpWithEmail } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/client";

type Mode = "choices" | "email";

const GoogleGlyph = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
    />
  </svg>
);

// One choice row — bordered pill with a leading glyph.
const ChoiceButton = ({
  onClick,
  disabled,
  glyph,
  children,
}: {
  onClick?: () => void;
  disabled?: boolean;
  glyph: React.ReactNode;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="relative flex h-14 w-full items-center justify-center rounded-2xl border border-neutral-200 px-4 text-[15px] font-semibold text-neutral-800 transition-colors hover:border-neutral-300 disabled:opacity-50"
  >
    <span className="absolute left-5 flex items-center">{glyph}</span>
    {children}
  </button>
);

export const AuthPanel = ({
  redirectTo = "/",
  onSuccess,
}: {
  redirectTo?: string;
  onSuccess?: () => void;
}) => {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("choices");
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const google = async () => {
    setLoading(true);
    const supabase = createClient();
    const next = encodeURIComponent(redirectTo);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${next}`,
      },
    });
    if (error) {
      toast.error("Google-ээр нэвтрэхийг эхлүүлж чадсангүй.");
      setLoading(false);
    }
    // On success the browser navigates to Google, so no further work here.
  };

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const action = register ? signUpWithEmail : signInWithEmail;
    const result = await action(email.trim(), password);
    if (!result.ok) {
      toast.error(result.error);
      setLoading(false);
      return;
    }
    if (register) {
      toast.success("Бүртгэл амжилттай. Тавтай морил!");
    }
    // Session cookies are set; refresh server components so the gate re-checks.
    if (onSuccess) {
      onSuccess();
      router.refresh();
    } else {
      router.push(redirectTo);
      router.refresh();
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="text-center">
        <h1 className="text-[28px] font-extrabold tracking-tight text-neutral-900">
          {register ? "Бүртгүүлэх" : "Нэвтрэх"}
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-neutral-500">
          {register
            ? "Шинэ бүртгэл үүсгээд манга уншиж эхэлээрэй."
            : "Тавтай морилно уу! Та бүртгэлтэй хаягаараа нэвтэрнэ үү."}
        </p>
      </div>

      {mode === "choices" ? (
        <div className="mt-8 space-y-4">
          <ChoiceButton
            onClick={google}
            disabled={loading}
            glyph={<GoogleGlyph />}
          >
            Google-ээр нэвтрэх
          </ChoiceButton>
          <ChoiceButton
            disabled
            glyph={<FacebookIcon className="size-5 text-[#1877F2]" />}
          >
            Facebook-ээр нэвтрэх
          </ChoiceButton>
          <ChoiceButton
            onClick={() => setMode("email")}
            glyph={<Mail className="size-5 text-neutral-700" />}
          >
            Имэйлээр нэвтрэх
          </ChoiceButton>

          <p className="pt-2 text-center text-sm text-neutral-500">
            {register ? "Бүртгэлтэй юу? " : "Бүртгэлгүй юу? "}
            <button
              type="button"
              onClick={() => setRegister((r) => !r)}
              className="font-semibold text-neutral-900 hover:underline"
            >
              {register ? "Нэвтрэх" : "Бүртгүүлэх"}
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={submitEmail} className="mt-8 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Имэйл</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tanii@mail.mn"
              className="h-12"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="auth-password">Нууц үг</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-12"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="h-12 w-full"
          >
            {loading ? "Түр хүлээнэ үү…" : register ? "Бүртгүүлэх" : "Нэвтрэх"}
          </Button>

          <div className="flex items-center justify-between pt-1 text-sm">
            <button
              type="button"
              onClick={() => setMode("choices")}
              className="text-neutral-500 hover:text-neutral-800"
            >
              ← Буцах
            </button>
            <button
              type="button"
              onClick={() => setRegister((r) => !r)}
              className="font-semibold text-neutral-900 hover:underline"
            >
              {register ? "Нэвтрэх" : "Бүртгүүлэх"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
