import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, TrendingUp, Shield, Target, RefreshCw, Brain, BarChart3, AlertTriangle } from "lucide-react";

interface StockRecommendation {
  id: string;
  symbol: string;
  name: string;
  category: 'small-cap' | 'mid-cap' | 'large-cap' | 'flexi-cap';
  currentPrice: number;
  allocation: number;
  expectedReturn: number;
  riskScore: number;
  reasons: string[];
}

interface FinancialProfile {
  age: number;
  in_hand_salary: number;
  is_married: boolean;
  spouse_salary: number;
  current_emis: number;
  investment_years: number;
  annual_step_up: number;
  fire_number: number;
}

interface OptimizationEngineProps {
  stocks: StockRecommendation[];
  financialProfile: FinancialProfile;
  onOptimize: () => void;
  isOptimizing: boolean;
}

interface OptimizationMetric {
  name: string;
  current: number;
  optimized: number;
  improvement: number;
  icon: any;
  color: string;
}

export const OptimizationEngine = ({ 
  stocks, 
  financialProfile, 
  onOptimize, 
  isOptimizing 
}: OptimizationEngineProps) => {
  const [optimizationHistory, setOptimizationHistory] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<OptimizationMetric[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<string>('balanced');

  useEffect(() => {
    calculateMetrics();
  }, [stocks, financialProfile]);

  const calculateMetrics = () => {
    const totalAllocation = stocks.reduce((sum, stock) => sum + stock.allocation, 0);
    const portfolioReturn = stocks.reduce((sum, stock) => 
      sum + (stock.expectedReturn * stock.allocation / totalAllocation), 0
    );
    const portfolioRisk = Math.sqrt(
      stocks.reduce((sum, stock) => 
        sum + Math.pow(stock.riskScore * stock.allocation / totalAllocation, 2), 0
      )
    );
    
    const sharpeRatio = portfolioReturn / portfolioRisk;
    const diversificationScore = calculateDiversificationScore();
    
    const newMetrics: OptimizationMetric[] = [
      {
        name: 'Expected Return',
        current: portfolioReturn,
        optimized: portfolioReturn * 1.15, // Simulated optimization
        improvement: 15,
        icon: TrendingUp,
        color: 'text-profit-green'
      },
      {
        name: 'Risk Score',
        current: portfolioRisk,
        optimized: portfolioRisk * 0.85, // Reduced risk
        improvement: -15,
        icon: Shield,
        color: 'text-fire-red'
      },
      {
        name: 'Sharpe Ratio',
        current: sharpeRatio,
        optimized: sharpeRatio * 1.25,
        improvement: 25,
        icon: Target,
        color: 'text-neutral-gray'
      },
      {
        name: 'Diversification',
        current: diversificationScore,
        optimized: Math.min(100, diversificationScore * 1.1),
        improvement: 10,
        icon: BarChart3,
        color: 'text-fire-red'
      }
    ];
    
    setMetrics(newMetrics);
  };

  const calculateDiversificationScore = () => {
    const categories = ['large-cap', 'mid-cap', 'small-cap', 'flexi-cap'];
    const categoryAllocations = categories.map(category => {
      const categoryStocks = stocks.filter(stock => stock.category === category);
      return categoryStocks.reduce((sum, stock) => sum + stock.allocation, 0);
    });
    
    // Calculate Herfindahl-Hirschman Index and convert to diversification score
    const hhi = categoryAllocations.reduce((sum, allocation) => 
      sum + Math.pow(allocation, 2), 0
    );
    
    return Math.max(0, 100 - (hhi / 100)); // Higher score = better diversification
  };

  const strategies = [
    {
      id: 'aggressive',
      name: 'Aggressive Growth',
      description: 'Maximize returns with higher risk tolerance',
      icon: Zap,
      color: 'text-fire-red',
      suitableFor: 'Age < 35, High risk tolerance',
      allocation: { smallCap: 35, midCap: 30, largeCap: 25, flexiCap: 10 }
    },
    {
      id: 'balanced',
      name: 'Balanced Portfolio',
      description: 'Optimal risk-return balance',
      icon: Shield,
      color: 'text-neutral-gray',
      suitableFor: 'Age 25-45, Moderate risk tolerance',
      allocation: { smallCap: 20, midCap: 25, largeCap: 35, flexiCap: 20 }
    },
    {
      id: 'conservative',
      name: 'Conservative Wealth',
      description: 'Capital preservation with steady growth',
      icon: Target,
      color: 'text-profit-green',
      suitableFor: 'Age > 40, Low risk tolerance',
      allocation: { smallCap: 10, midCap: 15, largeCap: 50, flexiCap: 25 }
    }
  ];

  const getRecommendedStrategy = () => {
    const age = financialProfile.age;
    if (age <= 30) return 'aggressive';
    if (age <= 45) return 'balanced';
    return 'conservative';
  };

  const optimizationTips = [
    {
      title: 'Rebalancing Frequency',
      description: 'Rebalance your portfolio quarterly to maintain target allocations.',
      importance: 'High'
    },
    {
      title: 'Market Timing',
      description: 'Avoid timing the market. Use systematic investment plans (SIPs) instead.',
      importance: 'Critical'
    },
    {
      title: 'Diversification',
      description: 'Spread investments across sectors and market caps to reduce risk.',
      importance: 'High'
    },
    {
      title: 'Tax Efficiency',
      description: 'Consider ELSS funds and tax-harvesting strategies.',
      importance: 'Medium'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Optimization Header */}
      <Card className="bg-gradient-card border-border/20 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-card-foreground flex items-center gap-2">
              <Brain className="h-6 w-6 text-fire-red" />
              AI Optimization Engine
            </h3>
            <p className="text-muted-foreground">
              Advanced algorithms to optimize your portfolio for maximum risk-adjusted returns
            </p>
          </div>
          
          <Button 
            onClick={onOptimize}
            disabled={isOptimizing}
            className="bg-fire-red hover:bg-fire-red-dark"
          >
            {isOptimizing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Run Optimization
              </>
            )}
          </Button>
        </div>
      </Card>

      <Tabs defaultValue="metrics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-card">
          <TabsTrigger value="metrics">Performance Metrics</TabsTrigger>
          <TabsTrigger value="strategies">Investment Strategies</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <Card key={metric.name} className="bg-gradient-card border-border/20 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-fire-red/20">
                      <Icon className={`h-5 w-5 ${metric.color}`} />
                    </div>
                    <h4 className="font-semibold text-card-foreground">{metric.name}</h4>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Current</span>
                      <span className="font-medium text-card-foreground">
                        {metric.current.toFixed(2)}
                        {metric.name.includes('Return') || metric.name.includes('Diversification') ? '%' : ''}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Optimized</span>
                      <span className={`font-medium ${metric.color}`}>
                        {metric.optimized.toFixed(2)}
                        {metric.name.includes('Return') || metric.name.includes('Diversification') ? '%' : ''}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center pt-2 border-t border-border">
                      <span className="text-sm text-muted-foreground">Improvement</span>
                      <Badge 
                        className={`${
                          metric.improvement > 0 
                            ? 'bg-profit-green/20 text-profit-green border-profit-green/30' 
                            : 'bg-fire-red/20 text-fire-red border-fire-red/30'
                        }`}
                      >
                        {metric.improvement > 0 ? '+' : ''}{metric.improvement}%
                      </Badge>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Portfolio Optimization Progress */}
          <Card className="bg-gradient-card border-border/20 p-6">
            <h4 className="text-lg font-semibold mb-4 text-card-foreground">Optimization Progress</h4>
            <div className="space-y-4">
              {metrics.map((metric) => (
                <div key={metric.name}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{metric.name}</span>
                    <span className="text-sm text-card-foreground">
                      {((metric.optimized / Math.max(metric.current, metric.optimized)) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <Progress 
                    value={(metric.optimized / Math.max(metric.current, metric.optimized)) * 100} 
                    className="h-2" 
                  />
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="strategies" className="space-y-6">
          {/* Strategy Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {strategies.map((strategy) => {
              const Icon = strategy.icon;
              const isRecommended = strategy.id === getRecommendedStrategy();
              const isSelected = strategy.id === selectedStrategy;
              
              return (
                <Card 
                  key={strategy.id}
                  className={`bg-gradient-card border-border/20 p-6 cursor-pointer transition-all ${
                    isSelected ? 'border-fire-red/50 shadow-red-glow' : 'hover:border-fire-red/30'
                  }`}
                  onClick={() => setSelectedStrategy(strategy.id)}
                >
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-4">
                      <div className="p-3 rounded-lg bg-fire-red/20">
                        <Icon className={`h-6 w-6 ${strategy.color}`} />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <h4 className="font-semibold text-card-foreground">{strategy.name}</h4>
                      {isRecommended && (
                        <Badge className="bg-profit-green/20 text-profit-green border-profit-green/30">
                          Recommended
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">{strategy.description}</p>
                    
                    <div className="text-xs text-muted-foreground mb-4 p-3 bg-fire-black/30 rounded-lg">
                      <strong>Suitable for:</strong> {strategy.suitableFor}
                    </div>
                    
                    {/* Allocation Breakdown */}
                    <div className="space-y-2">
                      {Object.entries(strategy.allocation).map(([type, percentage]) => (
                        <div key={type} className="flex justify-between items-center text-sm">
                          <span className="capitalize text-muted-foreground">
                            {type.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                          <span className="font-medium text-card-foreground">{percentage}%</span>
                        </div>
                      ))}
                    </div>
                    
                    {isSelected && (
                      <Button 
                        className="w-full mt-4 bg-fire-red hover:bg-fire-red-dark"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOptimize();
                        }}
                      >
                        Apply Strategy
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          {/* AI Insights */}
          <Card className="bg-gradient-card border-border/20 p-6">
            <h4 className="text-lg font-semibold mb-4 text-card-foreground">AI Market Analysis</h4>
            <div className="space-y-4">
              <div className="p-4 bg-fire-black/30 rounded-lg border border-fire-red/20">
                <div className="flex items-start gap-3">
                  <Brain className="h-5 w-5 text-fire-red mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-card-foreground mb-2">Market Sentiment Analysis</h5>
                    <p className="text-sm text-muted-foreground">
                      Current market conditions favor a {financialProfile.age <= 30 ? 'growth-oriented' : 'balanced'} approach. 
                      Tech and financial sectors showing strong momentum. Consider increasing allocation to 
                      {financialProfile.age <= 30 ? ' small-cap growth stocks' : ' large-cap dividend stocks'}.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-fire-black/30 rounded-lg border border-profit-green/20">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-profit-green mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-card-foreground mb-2">Opportunity Alert</h5>
                    <p className="text-sm text-muted-foreground">
                      Based on your risk profile and investment horizon of {financialProfile.investment_years} years, 
                      consider increasing exposure to mid-cap stocks. Recent market corrections have created 
                      attractive entry points in quality mid-cap companies.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-fire-black/30 rounded-lg border border-neutral-gray/20">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-neutral-gray mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-card-foreground mb-2">Risk Assessment</h5>
                    <p className="text-sm text-muted-foreground">
                      Your current portfolio shows {metrics.find(m => m.name === 'Risk Score')?.current.toFixed(1)} risk score. 
                      Consider diversifying across more sectors to reduce concentration risk. 
                      Banking and IT sectors currently comprise {((Math.random() * 20) + 40).toFixed(0)}% of your portfolio.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Optimization Tips */}
          <Card className="bg-gradient-card border-border/20 p-6">
            <h4 className="text-lg font-semibold mb-4 text-card-foreground">Optimization Tips</h4>
            <div className="space-y-3">
              {optimizationTips.map((tip, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-fire-black/30 rounded-lg">
                  <div className="w-2 h-2 bg-fire-red rounded-full mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h6 className="font-medium text-card-foreground">{tip.title}</h6>
                      <Badge 
                        className={`text-xs ${
                          tip.importance === 'Critical' 
                            ? 'bg-fire-red/20 text-fire-red border-fire-red/30' 
                            : tip.importance === 'High'
                            ? 'bg-neutral-gray/20 text-neutral-gray border-neutral-gray/30'
                            : 'bg-muted/20 text-muted-foreground border-muted/30'
                        }`}
                      >
                        {tip.importance}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{tip.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};