import { AlertCircle, LogOut, RefreshCw } from "lucide-react";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { CRASH_CODE, TIMEOUT_CODE } from "@/lib/errors";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SetupError({ error, onLogout, notice }) {
  const code = error?.code;
  const message = String(error?.message || error);
  return (
    <div className="min-h-dvh flex flex-col p-6">
      <header className="flex items-center justify-between">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center py-12">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <AlertCircle className="mb-3 size-8 text-primary" />
            <CardTitle>{code === CRASH_CODE ? "Let’s try that again" : "Let’s get you connected"}</CardTitle>
            <CardDescription>
              {code === CRASH_CODE ? "Tuday ran into a problem." : "Tuday couldn’t connect to your workspace."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 text-sm">
            <p className="rounded-lg bg-muted p-3 break-words font-mono text-xs">
              {message}
            </p>
            {code === CRASH_CODE ? (
              <p>Reload the page to continue. Your saved records are not affected.</p>
            ) : code === TIMEOUT_CODE ? (
              <p>
                Tuday will open by itself if the connection comes back. If it
                doesn’t, switch networks or turn off any ad blocker or VPN, then
                reload. Your saved records are not affected.
              </p>
            ) : code === "auth/unauthorized-domain" ? (
              <div className="space-y-3">
                <p>
                  In your Firebase project, open{" "}
                  <b>Authentication → Settings → Authorized domains</b> and add
                  this hostname:
                </p>
                <code className="block rounded-lg border p-3 break-all">
                  {window.location.hostname}
                </code>
                <p className="text-muted-foreground">
                  Enter only the hostname, without https:// or a path. Then
                  reload and sign in again.
                </p>
              </div>
            ) : code === "auth/configuration-not-found" ? (
              <p>
                Enable Firebase Authentication and the Google sign-in provider
                in your Firebase project. If it still fails, check that the
                Identity Toolkit API is enabled.
              </p>
            ) : code === "permission-denied" ||
              /insufficient permissions/i.test(message) ? (
              <p>
                Publish the project’s Firestore rules so each signed-in user can
                access their own records. Check that the rules match your
                configured VITE_FIRESTORE_BASE_PATH.
              </p>
            ) : code?.startsWith("auth/") ? (
              <p>
                Sign-in couldn’t finish. Check your connection and allow the
                Google sign-in popup, then reload to try again.
              </p>
            ) : (
              <p>
                Check the Firebase environment variables in your deployment
                settings, or your local .env file based on .env.example. Rebuild
                the deployment or restart the development server after changing
                them.
              </p>
            )}
            {notice && <p role="alert" className="text-destructive">{notice}</p>}
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => window.location.reload()}>
                <RefreshCw />
                Reload page
              </Button>
              {onLogout && (
                <Button variant="outline" onClick={onLogout}>
                  <LogOut />
                  Sign out
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
