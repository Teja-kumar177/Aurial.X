import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TrendingUp, Shield, Target, Zap, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { User as UserType } from '@supabase/supabase-js';

interface FireHeroProps {
  onStartJourney: () => void;
  user: UserType | null;
}

export const FireHero = ({ onStartJourney, user }: FireHeroProps) => {
  const { signOut } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-primary relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.02)_50%,transparent_75%)] bg-[length:60px_60px]" />
      
      {/* Header with user info */}
      <div className="relative z-10 p-4">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-fire-red" />
            <span className="text-xl font-bold text-fire-white">Aurial.X</span>
          </div>
          {user && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-fire-white">
                <User className="h-4 w-4" />
                <span className="text-sm">{user.email}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={signOut}
                className="border-fire-red text-fire-red hover:bg-fire-red hover:text-fire-white"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 mb-6">
            <Zap className="h-8 w-8 text-fire-red" />
            <h1 className="text-4xl md:text-6xl font-bold">
              <span className="text-fire-white">Aurial</span>
              <span className="text-fire-red">.X</span>
            </h1>
          </div>
          <h2 className="text-2xl md:text-4xl font-semibold text-fire-white mb-4">
            Financial Independence, Retire Early
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            AI-powered wealth analysis and portfolio optimization for your journey to financial freedom
          </p>
          <Button 
            size="lg" 
            onClick={onStartJourney}
            className="bg-fire-red hover:bg-fire-red-dark text-fire-white font-semibold px-8 py-4 shadow-red-glow transition-all duration-300"
          >
            Start Your FIRE Journey
          </Button>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="bg-gradient-card border-border/20 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <Target className="h-6 w-6 text-fire-red" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground">FIRE Number</h3>
            </div>
            <p className="text-muted-foreground">
              Calculate your exact financial independence number with inflation protection and 15% wealth buffer
            </p>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <TrendingUp className="h-6 w-6 text-fire-red" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground">Smart Allocation</h3>
            </div>
            <p className="text-muted-foreground">
              AI-driven portfolio optimization across small-cap, mid-cap, large-cap, and alternative investments
            </p>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <Shield className="h-6 w-6 text-fire-red" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground">Risk Management</h3>
            </div>
            <p className="text-muted-foreground">
              Age-based risk assessment with dynamic portfolio rebalancing to minimize losses
            </p>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="mt-16 text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div>
              <div className="text-3xl font-bold text-fire-red mb-2">25</div>
              <div className="text-sm text-muted-foreground">Years to FIRE</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-fire-red mb-2">4%</div>
              <div className="text-sm text-muted-foreground">SWP Rate</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-fire-red mb-2">15%</div>
              <div className="text-sm text-muted-foreground">Wealth Buffer</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-fire-red mb-2">∞</div>
              <div className="text-sm text-muted-foreground">Passive Income</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};