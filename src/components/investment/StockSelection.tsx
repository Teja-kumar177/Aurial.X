import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, Info, Star, Building2, Zap, Shield } from "lucide-react";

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

interface StockSelectionProps {
  stocks: StockRecommendation[];
  onStockUpdate: (stocks: StockRecommendation[]) => void;
}

export const StockSelection = ({ stocks, onStockUpdate }: StockSelectionProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStock, setSelectedStock] = useState<StockRecommendation | null>(null);

  const categories = [
    { id: 'all', label: 'All Stocks', icon: Building2 },
    { id: 'large-cap', label: 'Large Cap', icon: Shield },
    { id: 'mid-cap', label: 'Mid Cap', icon: TrendingUp },
    { id: 'small-cap', label: 'Small Cap', icon: Zap },
    { id: 'flexi-cap', label: 'Flexi Cap', icon: Star }
  ];

  const filteredStocks = selectedCategory === 'all' 
    ? stocks 
    : stocks.filter(stock => stock.category === selectedCategory);

  const getRiskColor = (score: number) => {
    if (score <= 2) return 'text-profit-green';
    if (score <= 3.5) return 'text-neutral-gray';
    return 'text-loss-red';
  };

  const getRiskLabel = (score: number) => {
    if (score <= 2) return 'Low Risk';
    if (score <= 3.5) return 'Medium Risk';
    return 'High Risk';
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'large-cap': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'mid-cap': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'small-cap': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'flexi-cap': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const handleAllocationChange = (stockId: string, newAllocation: number) => {
    const updatedStocks = stocks.map(stock => 
      stock.id === stockId ? { ...stock, allocation: Math.max(0, Math.min(100, newAllocation)) } : stock
    );
    onStockUpdate(updatedStocks);
  };

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <Card className="bg-gradient-card border-border/20 p-6">
        <h3 className="text-lg font-semibold mb-4 text-card-foreground">Filter by Category</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {categories.map(category => {
            const Icon = category.icon;
            const count = category.id === 'all' 
              ? stocks.length 
              : stocks.filter(stock => stock.category === category.id).length;
            
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 h-auto p-3 ${
                  selectedCategory === category.id 
                    ? 'bg-fire-red text-fire-white' 
                    : 'border-border hover:bg-card-hover'
                }`}
              >
                <Icon className="h-4 w-4" />
                <div className="text-left">
                  <div className="text-sm font-medium">{category.label}</div>
                  <div className="text-xs opacity-70">{count} stocks</div>
                </div>
              </Button>
            );
          })}
        </div>
      </Card>

      {/* Stock Grid */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredStocks.map(stock => (
          <Card 
            key={stock.id} 
            className="bg-gradient-card border-border/20 hover:border-fire-red/30 transition-all cursor-pointer"
            onClick={() => setSelectedStock(stock)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg text-card-foreground mb-1">
                    {stock.symbol.replace('.NS', '')}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mb-2">{stock.name}</p>
                  <Badge className={`text-xs ${getCategoryColor(stock.category)}`}>
                    {stock.category.replace('-', ' ').toUpperCase()}
                  </Badge>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-fire-white">₹{stock.currentPrice.toFixed(2)}</div>
                  <div className="flex items-center gap-1 text-sm text-profit-green">
                    <TrendingUp className="h-3 w-3" />
                    +{stock.expectedReturn.toFixed(1)}%
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              {/* Allocation */}
              <div className="space-y-3 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Portfolio Allocation</span>
                  <span className="text-sm font-medium text-fire-red">{stock.allocation.toFixed(1)}%</span>
                </div>
                <Progress value={stock.allocation} className="h-2" />
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAllocationChange(stock.id, stock.allocation - 1);
                    }}
                    className="h-6 w-6 p-0 text-xs"
                  >
                    -
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAllocationChange(stock.id, stock.allocation + 1);
                    }}
                    className="h-6 w-6 p-0 text-xs"
                  >
                    +
                  </Button>
                </div>
              </div>

              {/* Risk Score */}
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-muted-foreground">Risk Level</span>
                <div className={`flex items-center gap-1 text-sm ${getRiskColor(stock.riskScore)}`}>
                  <Shield className="h-3 w-3" />
                  {getRiskLabel(stock.riskScore)}
                </div>
              </div>

              {/* Key Reasons */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Info className="h-3 w-3" />
                  <span>AI Selection Reasons</span>
                </div>
                <div className="space-y-1">
                  {stock.reasons.slice(0, 2).map((reason, index) => (
                    <div key={index} className="text-xs text-muted-foreground flex items-start gap-2">
                      <div className="w-1 h-1 bg-fire-red rounded-full mt-1.5 flex-shrink-0" />
                      {reason}
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <Button
                className="w-full mt-4 bg-fire-red/10 text-fire-red border-fire-red/20 hover:bg-fire-red hover:text-fire-white"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedStock(stock);
                }}
              >
                View Details
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stock Detail Modal */}
      {selectedStock && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="bg-gradient-card border-border/20 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl text-card-foreground">
                    {selectedStock.symbol.replace('.NS', '')}
                  </CardTitle>
                  <p className="text-muted-foreground">{selectedStock.name}</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedStock(null)}
                  className="text-muted-foreground hover:text-fire-red"
                >
                  ✕
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Price & Performance */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Current Price</p>
                  <p className="text-2xl font-bold text-fire-white">₹{selectedStock.currentPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Expected Return</p>
                  <p className="text-2xl font-bold text-profit-green">{selectedStock.expectedReturn.toFixed(1)}%</p>
                </div>
              </div>

              {/* Allocation Control */}
              <div className="space-y-3">
                <h4 className="font-semibold text-card-foreground">Portfolio Allocation</h4>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    onClick={() => handleAllocationChange(selectedStock.id, selectedStock.allocation - 5)}
                    className="px-3"
                  >
                    -5%
                  </Button>
                  <div className="flex-1">
                    <Progress value={selectedStock.allocation} className="h-3" />
                    <p className="text-center text-sm mt-1 text-fire-red font-medium">
                      {selectedStock.allocation.toFixed(1)}%
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => handleAllocationChange(selectedStock.id, selectedStock.allocation + 5)}
                    className="px-3"
                  >
                    +5%
                  </Button>
                </div>
              </div>

              {/* AI Analysis */}
              <div className="space-y-3">
                <h4 className="font-semibold text-card-foreground">AI Selection Analysis</h4>
                <div className="space-y-2">
                  {selectedStock.reasons.map((reason, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-fire-black/30 rounded-lg">
                      <div className="w-2 h-2 bg-fire-red rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm text-card-foreground">{reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Assessment */}
              <div className="p-4 bg-fire-black/30 rounded-lg border border-fire-red/20">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className={`h-5 w-5 ${getRiskColor(selectedStock.riskScore)}`} />
                  <span className="font-semibold text-card-foreground">Risk Assessment</span>
                </div>
                <p className={`text-sm ${getRiskColor(selectedStock.riskScore)}`}>
                  {getRiskLabel(selectedStock.riskScore)} (Score: {selectedStock.riskScore}/5.0)
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-border">
                <Button 
                  className="flex-1 bg-fire-red hover:bg-fire-red-dark"
                  onClick={() => {
                    // Add to watchlist or invest logic
                    setSelectedStock(null);
                  }}
                >
                  Add to Investment Queue
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => setSelectedStock(null)}
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};