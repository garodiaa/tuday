import { lazy, Suspense, useState } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SetupError } from "@/components/SetupError";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { useAuth } from "@/hooks/useAuth";
import { importOrReload } from "@/lib/importOrReload";

// The workspace brings in the Firestore SDK, which visitors who are only
// reading the welcome page don't need to download.
const WorkspacePage = lazy(() => importOrReload(() => import("./WorkspacePage")));

export default function DashboardPage() {
  const { user, loading, error, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("calendar");
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleLogin = async () => {
    setSigningIn(true);
    setLoginError("");
    try {
      await login();
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setSigningIn(false);
    }
  };
  const handleLogout = async () => {
    await logout();
    setLoginError("");
  };

  if (loading) return <LoadingScreen />;
  if (error) return <SetupError error={error} />;
  if (!user) return <WelcomeScreen onLogin={handleLogin} busy={signingIn} error={loginError} />;
  return (
    <Suspense fallback={<LoadingScreen />}>
      {/* The key drops every draft when the account changes. */}
      <WorkspacePage key={user.uid} user={user} logout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab} />
    </Suspense>
  );
}
