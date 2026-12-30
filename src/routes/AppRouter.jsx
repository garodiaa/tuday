import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import DashboardPage from "../pages/DashboardPage";
import PrivacyPage from "../pages/PrivacyPage";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Brand } from "@/components/Brand";

function NotFound() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);
  return (
    <div className="min-h-dvh grid place-items-center bg-background p-6">
      <Card className="max-w-sm w-full">
        <CardHeader>
          <Brand />
          <CardTitle className="mt-6 text-2xl">A little off course.</CardTitle>
          <CardDescription>
            This page doesn’t exist. Your workspace is just a click away.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link to="/">Back to Tuday</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* One route for both languages, so switching keeps the page mounted. */}
        <Route path="/bn?" element={<DashboardPage />} />
        <Route path="/bn?/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
