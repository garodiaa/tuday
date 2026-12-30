import { Analytics } from "@vercel/analytics/react";
import { AppRouter } from "./routes/AppRouter";
import { ErrorBoundary } from "./components/ErrorBoundary";

export default function App() {
  return (
    <>
      <ErrorBoundary>
        <AppRouter />
      </ErrorBoundary>
      {import.meta.env.PROD && <Analytics />}
    </>
  );
}
