import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DefaultProviders } from "./components/providers/default.tsx";
import Preloader from "./components/Preloader/Preloader.tsx";
import { SmoothScrollProvider } from "./components/providers/smooth-scroll.tsx";
// import AuthCallback from "./pages/auth/Callback.tsx";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import ServiceDetail from "./pages/ServiceDetail.tsx";

const Admin = lazy(() => import("./pages/Admin.tsx"));

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);

  return (
    <DefaultProviders>
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}
      <SmoothScrollProvider>
        <BrowserRouter>
          <main style={{ visibility: preloaderDone ? "visible" : "hidden" }}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route
              path="/admin"
              element={
                <Suspense
                  fallback={
                    <div className="admin-shell flex min-h-screen items-center justify-center text-zinc-300">
                      Loading admin...
                    </div>
                  }
                >
                  <Admin />
                </Suspense>
              }
            />
            <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            {/* <Route path="/auth/callback" element={<AuthCallback />} /> */}
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </main>
        </BrowserRouter>
      </SmoothScrollProvider>
    </DefaultProviders>
  );
}
