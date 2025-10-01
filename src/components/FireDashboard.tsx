import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Target, Shield, DollarSign, PieChart, AlertTriangle, ArrowLeft, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface FireData {
  inHandSalary: number;
  isMarried: boolean;
  spouseSalary: number;
  currentEMIs: number;
  age: number;
  investmentYears: number;
  annualStepUp: number;
  fireNumber: number;
}

interface FireDashboardProps {
  data: FireData;
  onBackToHero: () => void;
}

export const FireDashboard = ({ data, onBackToHero }: FireDashboardProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const totalIncome = data.inHandSalary + (data.isMarried ? data.spouseSalary : 0);
  const disposableIncome = totalIncome - data.currentEMIs;
  const recommendedInvestment = disposableIncome * 0.4; // 40% of disposable income
  
  // Risk assessment based on age
  const getRiskProfile = () => {
    if (data.age <= 30) return { level: "Aggressive", color: "fire-red", percentage: 80 };
    if (data.age <= 40) return { level: "Moderate", color: "neutral-gray", percentage: 60 };
    return { level: "Conservative", color: "profit-green", percentage: 40 };
  };

  const riskProfile = getRiskProfile();

  // AI Portfolio Allocation
  const portfolioAllocation = {
    smallCap: data.age <= 30 ? 25 : data.age <= 40 ? 20 : 10,
    midCap: data.age <= 30 ? 25 : data.age <= 40 ? 25 : 20,
    largeCap: data.age <= 30 ? 30 : data.age <= 40 ? 35 : 45,
    flexiCap: data.age <= 30 ? 15 : data.age <= 40 ? 15 : 20,
    elss: 5,
    alternative: data.age <= 30 ? 0 : data.age <= 40 ? 0 : 5
  };

  const monthsToFire = data.investmentYears * 12;
  const progressToFire = 0; // This would be calculated based on current investments

  return (
    <div className="min-h-screen bg-gradient-primary p-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header with Navigation */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onBackToHero}
              className="text-fire-white hover:text-fire-red"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-fire-white">Your FIRE Dashboard</h1>
              <p className="text-muted-foreground">AI-powered analysis for financial independence</p>
            </div>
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

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <Target className="h-6 w-6 text-fire-red" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">FIRE Number</p>
                <p className="text-2xl font-bold text-fire-red">₹{data.fireNumber.toLocaleString()}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-profit-green/20">
                <DollarSign className="h-6 w-6 text-profit-green" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monthly Investment</p>
                <p className="text-2xl font-bold text-profit-green">₹{recommendedInvestment.toLocaleString()}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-neutral-gray/20">
                <Shield className="h-6 w-6 text-neutral-gray" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Risk Profile</p>
                <Badge variant="outline" className="text-sm border-fire-red text-fire-red">
                  {riskProfile.level}
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <TrendingUp className="h-6 w-6 text-fire-red" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Years to FIRE</p>
                <p className="text-2xl font-bold text-fire-white">{data.investmentYears}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Portfolio Allocation */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-card border-border/20 p-6">
              <div className="flex items-center gap-3 mb-6">
                <PieChart className="h-6 w-6 text-fire-red" />
                <h2 className="text-xl font-semibold text-card-foreground">AI Portfolio Allocation</h2>
              </div>
              
              <div className="space-y-4">
                {Object.entries(portfolioAllocation).map(([key, percentage]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="capitalize text-card-foreground font-medium">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="text-fire-red font-semibold">{percentage}%</span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-fire-black/30 rounded-lg border border-fire-red/20">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-fire-red mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-card-foreground mb-2">AI Recommendation</h3>
                    <p className="text-sm text-muted-foreground">
                      Based on your age ({data.age}) and risk profile, this allocation balances growth potential 
                      with risk management. The portfolio will be rebalanced weekly based on market conditions.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* FIRE Progress */}
            <Card className="bg-gradient-card border-border/20 p-6">
              <h3 className="text-lg font-semibold text-card-foreground mb-4">FIRE Progress</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-fire-red mb-2">{progressToFire}%</div>
                  <p className="text-sm text-muted-foreground">Progress to Financial Independence</p>
                </div>
                <Progress value={progressToFire} className="h-3" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Started</span>
                  <span>{monthsToFire} months to go</span>
                </div>
              </div>
            </Card>

            {/* Financial Summary */}
            <Card className="bg-gradient-card border-border/20 p-6">
              <h3 className="text-lg font-semibold text-card-foreground mb-4">Financial Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Monthly Income</span>
                  <span className="text-card-foreground font-medium">₹{totalIncome.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">EMIs/Loans</span>
                  <span className="text-loss-red">-₹{data.currentEMIs.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Disposable Income</span>
                  <span className="text-profit-green">₹{disposableIncome.toLocaleString()}</span>
                </div>
                <hr className="border-border" />
                <div className="flex justify-between font-semibold">
                  <span className="text-card-foreground">Recommended Investment</span>
                  <span className="text-fire-red">₹{recommendedInvestment.toLocaleString()}</span>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
              <Button 
                onClick={() => navigate('/invest')}
                className="w-full bg-fire-red hover:bg-fire-red-dark text-fire-white"
              >
                Start Investing
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-border"
                onClick={onBackToHero}
              >
                Adjust Parameters
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};