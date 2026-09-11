import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Loader } from "lucide-react";
import { Button } from "./ui/button";
interface ProtectedRouteProps {
  children: React.ReactNode;
}
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading, authReady } = useAuth();

  console.log(`[ProtectedRoute] user=${user?.id}, loading=${loading}, authReady=${authReady}`);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className=" rounded-2xl border-0 shadow-2xl">
          <CardContent className="pt-6 text-center">
            <Loader className="sm:w-7 sm:h-7 animate-spin mx-auto mb-4" />
            <h2 className="sm:text-2xl text-lg font-bold mb-4">Loading...</h2>
            <p className="text-muted-foreground">
              Please wait while we authenticate you.
            </p>
            <p className="text-muted-foreground text-sm mt-2">
              If this takes more than 15 seconds, a redirect will occur.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }
  if (!user) {
    console.log("[ProtectedRoute] No user, redirecting to /dashboard");
    return <Navigate to="/dashboard" replace />;
  }
  console.log("[ProtectedRoute] Authenticated, rendering children");
  return <>{children}</>;
};
export default ProtectedRoute;
