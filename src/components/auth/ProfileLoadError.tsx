import { useNavigate } from "react-router-dom";
import { AlertCircle, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

function plainMessage(message: string): string {
  const text = message.trim();
  if (
    !text ||
    /failed to fetch|networkerror|load failed|network request failed|non-json|econnrefused/i.test(text)
  ) {
    return "We could not reach the server. Try again in a moment.";
  }
  return text;
}

export function ProfileLoadError({ message }: { message: string }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleBackToSignIn = async () => {
    await logout();
    navigate("/signin", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <CardTitle>Could not open your account</CardTitle>
          </div>
          <CardDescription>{plainMessage(message)}</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button onClick={() => window.location.reload()}>Try again</Button>
          <Button variant="outline" onClick={handleBackToSignIn}>
            <LogIn className="h-4 w-4 mr-2" />
            Back to sign in
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
