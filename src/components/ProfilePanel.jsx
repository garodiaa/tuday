import { LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { PageHeading, UserAvatar } from "./Workspace";
import { ThemeToggle } from "./ThemeToggle";

export function ProfilePanel({ user, onLogout, busy }) {
  return (
    <>
      <PageHeading
        eyebrow="Your personal space"
        title="Profile & preferences"
        description="A workspace that feels like yours."
      />
      <div className="max-w-2xl space-y-6">
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle>Your account</CardTitle>
            <CardDescription>You’re signed in with Google.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <UserAvatar user={user} className="size-16" />
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold">
                  {user.displayName || "Tuday user"}
                </h2>
                <p className="break-all text-sm text-muted-foreground">
                  {user.email}
                </p>
                <Badge variant="secondary" className="mt-2 gap-1.5">
                  <ShieldCheck className="size-3" />
                  Personal account
                </Badge>
              </div>
            </div>
            <Separator className="my-6" />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                Your teaching records stay with your account. Sign in on another
                device to pick up where you left off.
              </p>
              <Button variant="outline" onClick={onLogout} disabled={busy}>
                <LogOut />
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              A comfortable view, morning or evening.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Light & dark mode</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Your preference is saved on this device.
              </p>
            </div>
            <ThemeToggle />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
