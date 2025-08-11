import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { AuthPage } from "./components/AuthPage";
import { ChatApp } from "./components/ChatApp";
import { Toaster } from "sonner";
import { useEffect } from "react";
import { useMutation } from "convex/react";

export default function App() {
  const user = useQuery(api.users.getCurrentUser);
  const setOnlineStatus = useMutation(api.users.setOnlineStatus);

  useEffect(() => {
    if (user) {
      setOnlineStatus({ isOnline: true });
      
      const handleBeforeUnload = () => {
        setOnlineStatus({ isOnline: false });
      };

      window.addEventListener("beforeunload", handleBeforeUnload);
      return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }
  }, [user, setOnlineStatus]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Authenticated>
        <ChatApp user={user} />
      </Authenticated>
      <Unauthenticated>
        <AuthPage />
      </Unauthenticated>
      <Toaster 
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            color: '#f1f5f9',
          },
        }}
      />
    </div>
  );
}
