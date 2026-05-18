"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authService } from "@/services/auth.service";
import { Card, CardContent, CardTitle, CardDescription, Button } from "@/components/ui";
import { CheckCircle2, AlertCircle, Loader2, Zap } from "lucide-react";
import Link from "next/link";

export default function VerifyEmailPage() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const router = useRouter();
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setState("error");
      setMessage("No verification token found in the link.");
      return;
    }
    authService
      .verifyEmail(token)
      .then(() => {
        setState("success");
        setTimeout(() => router.push("/login"), 2500);
      })
      .catch((e: { message?: string }) => {
        setState("error");
        setMessage(e?.message ?? "Invalid or expired verification link.");
      });
  }, [token, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Zap className="h-6 w-6 text-primary-foreground" />
          </div>
        </div>
        <Card className="text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            {state === "loading" && (
              <>
                <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                <CardTitle>Verifying your email…</CardTitle>
                <CardDescription>Please wait a moment.</CardDescription>
              </>
            )}
            {state === "success" && (
              <>
                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
                <CardTitle>Email verified!</CardTitle>
                <CardDescription>Redirecting you to login…</CardDescription>
              </>
            )}
            {state === "error" && (
              <>
                <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                <CardTitle>Verification failed</CardTitle>
                <CardDescription>{message}</CardDescription>
                <Button variant="outline" asChild>
                  <Link href="/login">Back to login</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
