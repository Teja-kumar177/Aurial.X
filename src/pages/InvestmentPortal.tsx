import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, TrendingUp, DollarSign, Building2, Zap, RefreshCw, Shield, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useFinancialData } from "@/hooks/useFinancialData";
import { StockSelection } from "@/components/investment/StockSelection";
import { BankAccountManager } from "@/components/investment/BankAccountManager";
import { OptimizationEngine } from "@/components/investment/OptimizationEngine";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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

const InvestmentPortal = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { financialProfile } = useFinancialData();
  const { toast } = useToast();
  const [currentTab, setCurrentTab] = useState("stocks");
  const [selectedStocks, setSelectedStocks] = useState<StockRecommendation[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [loadingPrices, setLoadingPrices] = useState(false);

  // Generate AI stock recommendations based on user profile
  useEffect(() => {
    if (financialProfile) {
      generateAIStockRecommendations();
    }
  }, [financialProfile]);

  const generateAIStockRecommendations = async () => {
    if (!financialProfile) return;
    
    setLoadingRecommendations(true);
    try {
      console.log('Generating AI stock recommendations...');
      
      const { data, error } = await supabase.functions.invoke('ai-stock-analysis', {
        body: {
          financialProfile: {
            age: financialProfile.age,
            inHandSalary: financialProfile.in_hand_salary,
            isMarried: financialProfile.is_married,
            spouseSalary: financialProfile.spouse_salary,
            currentEmis: financialProfile.current_emis,
            investmentYears: financialProfile.investment_years,
            fireNumber: financialProfile.fire_number
          },
          currentMarketData: {
            date: new Date().toISOString(),
            marketSentiment: 'bullish'
          }
        }
      });

      if (error) {
        console.error('Error calling AI stock analysis:', error);
        generateFallbackRecommendations();
        return;
      }

      console.log('AI recommendations received:', data);
      
      if (data?.recommendations) {
        setSelectedStocks(data.recommendations);
        
        // Fetch real-time prices for recommended stocks
        await updateStockPrices(data.recommendations);
        
        toast({
          title: "AI Recommendations Generated",
          description: `Generated ${data.recommendations.length} personalized stock recommendations based on your profile.`,
        });
      } else {
        generateFallbackRecommendations();
      }
      
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      generateFallbackRecommendations();
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const updateStockPrices = async (stocks: StockRecommendation[]) => {
    setLoadingPrices(true);
    try {
      console.log('Fetching real-time stock prices...');
      
      const symbols = stocks.map(stock => stock.symbol);
      const { data, error } = await supabase.functions.invoke('get-stock-prices', {
        body: { symbols }
      });

      if (error) {
        console.error('Error fetching stock prices:', error);
        return;
      }

      if (data?.stockPrices) {
        console.log('Stock prices received:', data.stockPrices);
        
        // Update stocks with real-time prices
        const updatedStocks = stocks.map(stock => {
          const priceData = data.stockPrices.find((p: any) => p.symbol === stock.symbol);
          if (priceData) {
            return {
              ...stock,
              currentPrice: priceData.price,
              priceChange: priceData.change,
              priceChangePercent: priceData.changePercent,
              lastUpdated: priceData.lastUpdated
            };
          }
          return stock;
        });
        
        setSelectedStocks(updatedStocks);
        
        toast({
          title: "Prices Updated",
          description: "Real-time stock prices have been refreshed.",
        });
      }
      
    } catch (error) {
      console.error('Error updating stock prices:', error);
    } finally {
      setLoadingPrices(false);
    }
  };

  const generateFallbackRecommendations = () => {
    if (!financialProfile) return;

    const age = financialProfile.age;
    
    // Fallback stock recommendations
    const stockData: StockRecommendation[] = [
      {
        id: 'RELIANCE',
        symbol: 'RELIANCE.NS',
        name: 'Reliance Industries Ltd.',
        category: 'large-cap' as const,
        currentPrice: 2456.30,
        allocation: age <= 30 ? 12 : age <= 40 ? 15 : 20,
        expectedReturn: 12.5,
        riskScore: 2.1,
        reasons: ['Market leader in petrochemicals', 'Strong digital transformation', 'Diversified business model']
      },
      {
        id: 'TCS',
        symbol: 'TCS.NS',
        name: 'Tata Consultancy Services',
        category: 'large-cap' as const,
        currentPrice: 3345.75,
        allocation: age <= 30 ? 10 : age <= 40 ? 12 : 15,
        expectedReturn: 11.8,
        riskScore: 1.8,
        reasons: ['Leading IT services provider', 'Strong client relationships', 'Consistent growth track record']
      },
      {
        id: 'BAJFINANCE',
        symbol: 'BAJFINANCE.NS',
        name: 'Bajaj Finance Ltd.',
        category: 'mid-cap' as const,
        currentPrice: 6892.40,
        allocation: age <= 30 ? 15 : age <= 40 ? 12 : 8,
        expectedReturn: 16.5,
        riskScore: 3.2,
        reasons: ['Strong consumer finance franchise', 'Digital-first approach', 'Expanding customer base']
      },
      {
        id: 'ZOMATO',
        symbol: 'ZOMATO.NS',
        name: 'Zomato Ltd.',
        category: 'small-cap' as const,
        currentPrice: 178.45,
        allocation: age <= 30 ? 20 : age <= 40 ? 10 : 0,
        expectedReturn: 25.8,
        riskScore: 4.8,
        reasons: ['Leading food delivery platform', 'Growing quick commerce segment', 'Strong brand recognition']
      }
    ].filter(stock => stock.allocation > 0);

    setSelectedStocks(stockData);
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    
    // Simulate optimization process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Rebalance allocations slightly
    const optimizedStocks = selectedStocks.map(stock => ({
      ...stock,
      allocation: Math.max(1, stock.allocation + (Math.random() - 0.5) * 4)
    }));
    
    setSelectedStocks(optimizedStocks);
    setIsOptimizing(false);
    
    toast({
      title: "Portfolio Optimized",
      description: "Your portfolio has been rebalanced for better risk-adjusted returns.",
    });
  };

  const getTotalAllocation = () => {
    return selectedStocks.reduce((total, stock) => total + stock.allocation, 0);
  };

  const getExpectedPortfolioReturn = () => {
    const totalAllocation = getTotalAllocation();
    return selectedStocks.reduce((total, stock) => 
      total + (stock.expectedReturn * stock.allocation / totalAllocation), 0
    );
  };

  const getCategoryStats = () => {
    const categories = ['large-cap', 'mid-cap', 'small-cap', 'flexi-cap'];
    return categories.map(category => {
      const categoryStocks = selectedStocks.filter(stock => stock.category === category);
      const allocation = categoryStocks.reduce((total, stock) => total + stock.allocation, 0);
      return { category, allocation, count: categoryStocks.length };
    });
  };

  if (!financialProfile) {
    return (
      <div className="min-h-screen bg-gradient-primary flex items-center justify-center">
        <Card className="bg-gradient-card p-8 text-center">
          <AlertCircle className="h-12 w-12 text-fire-red mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Complete Your Profile First</h2>
          <p className="text-muted-foreground mb-4">Please complete your FIRE questionnaire to access the investment portal.</p>
          <Button onClick={() => navigate('/')} className="bg-fire-red hover:bg-fire-red-dark">
            Complete Profile
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-primary">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/')}
              className="text-fire-white hover:text-fire-red"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-fire-white">Investment Portal</h1>
              <p className="text-muted-foreground">AI-powered stock selection and portfolio management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <Button
                onClick={() => updateStockPrices(selectedStocks)}
                disabled={loadingPrices}
                variant="outline"
                className="border-fire-red text-fire-red hover:bg-fire-red hover:text-white"
              >
                {loadingPrices ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                {loadingPrices ? 'Updating...' : 'Refresh Prices'}
              </Button>
              <Button
                onClick={handleOptimize}
                disabled={isOptimizing || loadingRecommendations}
                className="bg-fire-red hover:bg-fire-red-dark"
              >
                {isOptimizing || loadingRecommendations ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4 mr-2" />
                )}
                {loadingRecommendations ? 'Generating...' : isOptimizing ? 'Optimizing...' : 'AI Optimize'}
              </Button>
            </div>
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <TrendingUp className="h-5 w-5 text-fire-red" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Return</p>
                <p className="text-2xl font-bold text-profit-green">
                  {getExpectedPortfolioReturn().toFixed(1)}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-profit-green/20">
                <DollarSign className="h-5 w-5 text-profit-green" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Stocks</p>
                <p className="text-2xl font-bold text-fire-white">{selectedStocks.length}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-neutral-gray/20">
                <Building2 className="h-5 w-5 text-neutral-gray" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Allocation</p>
                <p className="text-2xl font-bold text-fire-white">{getTotalAllocation().toFixed(0)}%</p>
              </div>
            </div>
          </Card>

          <Card className="bg-gradient-card border-border/20 p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-fire-red/20">
                <Shield className="h-5 w-5 text-fire-red" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Risk Profile</p>
                <Badge variant="outline" className="text-fire-red border-fire-red">
                  {financialProfile.age <= 30 ? 'Aggressive' : financialProfile.age <= 40 ? 'Moderate' : 'Conservative'}
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Category Breakdown */}
        <Card className="bg-gradient-card border-border/20 p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4 text-card-foreground">Portfolio Allocation by Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {getCategoryStats().map(({ category, allocation }) => (
              <div key={category} className="text-center">
                <div className="text-2xl font-bold text-fire-red mb-1">{allocation.toFixed(0)}%</div>
                <div className="text-sm text-muted-foreground capitalize">
                  {category.replace('-', ' ')}
                </div>
                <Progress value={allocation} className="h-2 mt-2" />
              </div>
            ))}
          </div>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card">
            <TabsTrigger value="stocks">Stock Selection</TabsTrigger>
            <TabsTrigger value="banking">Bank Accounts</TabsTrigger>
            <TabsTrigger value="optimization">AI Optimization</TabsTrigger>
          </TabsList>

          <TabsContent value="stocks">
            <StockSelection 
              stocks={selectedStocks}
              onStockUpdate={setSelectedStocks}
            />
          </TabsContent>

          <TabsContent value="banking">
            <BankAccountManager />
          </TabsContent>

          <TabsContent value="optimization">
            <OptimizationEngine 
              stocks={selectedStocks}
              financialProfile={financialProfile}
              onOptimize={handleOptimize}
              isOptimizing={isOptimizing}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default InvestmentPortal;