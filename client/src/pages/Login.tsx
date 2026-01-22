import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Lock } from "lucide-react";

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      setIsLoading(false);
      if (data.success) {
        toast.success("Access granted");
        onLoginSuccess();
      } else {
        toast.error("Invalid password");
        setPassword("");
      }
    },
    onError: () => {
      setIsLoading(false);
      toast.error("Login failed");
      setPassword("");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      toast.error("Please enter a password");
      return;
    }
    setIsLoading(true);
    loginMutation.mutate({ password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logos */}
        <div className="flex items-center justify-center gap-8 mb-8">
          <img 
            src="/logos/GeneratorSource_Logo_Wide.jpg" 
            alt="Generator Source" 
            className="h-16 object-contain"
          />
          <div className="h-12 w-px bg-border" />
          <img 
            src="/logos/PCC_Logo.svg" 
            alt="Pensacola Christian College" 
            className="h-16 object-contain"
          />
        </div>

        <Card className="border-2">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">PCC Load Bank Scheduler</CardTitle>
            <CardDescription>
              Enter password to access the scheduling system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="text-center text-lg"
                  autoFocus
                />
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? "Verifying..." : "Access System"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          <p>Generator Source Load Bank Testing</p>
          <p>Pensacola Christian College • 250 Brent Lane, Pensacola, FL</p>
        </div>
      </div>
    </div>
  );
}
