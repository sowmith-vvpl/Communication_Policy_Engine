import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PolicyStoreProvider, usePolicyStore } from "./lib/policy-store";
import LoginPage from "./routes/index";
import { AppShell } from "./components/app/shell";
import Dashboard from "./routes/app.index";
import Policies from "./routes/app.policies";
import Designer from "./routes/app.designer";
import Timetable from "./routes/app.timetable";
import Versions from "./routes/app.versions";
import Approvals from "./routes/app.approvals";
import Analytics from "./routes/app.analytics";
import Settings from "./routes/app.settings";
import { ShieldAlert, X } from "lucide-react";

const queryClient = new QueryClient();

function ToastNotification() {
  const { toastMessage, setToastMessage } = usePolicyStore();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex max-w-md items-center gap-3 rounded-xl border border-primary/40 bg-surface/95 px-4 py-3 text-[13px] text-foreground shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/20 text-primary">
        <ShieldAlert className="h-4 w-4" />
      </div>
      <div className="flex-1 font-medium">{toastMessage}</div>
      <button
        onClick={() => setToastMessage(null)}
        className="rounded-md p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PolicyStoreProvider>
        <BrowserRouter>
          <ToastNotification />
          <Routes>
            {/* Public Login Route */}
            <Route path="/" element={<LoginPage />} />

            {/* Dashboard Shell Routes */}
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="policies" element={<Policies />} />
              <Route path="designer" element={<Designer />} />
              <Route path="timetable" element={<Timetable />} />
              <Route path="versions" element={<Versions />} />
              <Route path="approvals" element={<Approvals />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Fallback to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PolicyStoreProvider>
    </QueryClientProvider>
  );
}
