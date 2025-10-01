import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FinancialProfile {
  age: number;
  inHandSalary: number;
  isMarried: boolean;
  spouseSalary?: number;
  currentEmis: number;
  investmentYears: number;
  fireNumber: number;
}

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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { financialProfile, currentMarketData } = await req.json();
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

    if (!OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    console.log('Generating AI stock recommendations for profile:', {
      age: financialProfile.age,
      investmentYears: financialProfile.investmentYears
    });

    const prompt = `As a professional financial advisor, analyze the following investor profile and current market conditions to recommend Indian stocks:

Investor Profile:
- Age: ${financialProfile.age}
- Investment Horizon: ${financialProfile.investmentYears} years
- Monthly Income: ₹${financialProfile.inHandSalary}
- Marital Status: ${financialProfile.isMarried ? 'Married' : 'Single'}
- Spouse Income: ₹${financialProfile.spouseSalary || 0}
- Current EMIs: ₹${financialProfile.currentEmis}
- FIRE Target: ₹${financialProfile.fireNumber}

Current Market Data: ${JSON.stringify(currentMarketData)}

Please provide 8-10 Indian stock recommendations distributed across:
- Large Cap (3-4 stocks): Blue chip companies like Reliance, TCS, HDFC Bank
- Mid Cap (2-3 stocks): Growing companies like Bajaj Finance, Avenue Supermarts
- Small Cap (2-3 stocks): High growth potential like Zomato, Policy Bazaar
- Flexi Cap (1-2 stocks): Mix like Axis Bank, Wipro

For each recommendation, provide:
1. Stock symbol (with .NS suffix for NSE)
2. Company name
3. Allocation percentage (total should be 100%)
4. Expected annual return (realistic %)
5. Risk score (1-5, where 5 is highest risk)
6. 3 key reasons for recommendation

Consider the investor's age for risk allocation:
- Age ≤30: Aggressive (higher small/mid cap allocation)
- Age 31-40: Moderate (balanced allocation)
- Age >40: Conservative (higher large cap allocation)

Return ONLY a valid JSON array with this structure:
[
  {
    "id": "RELIANCE",
    "symbol": "RELIANCE.NS",
    "name": "Reliance Industries Ltd.",
    "category": "large-cap",
    "allocation": 15,
    "expectedReturn": 12.5,
    "riskScore": 2.1,
    "reasons": ["Reason 1", "Reason 2", "Reason 3"]
  }
]`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a professional Indian stock market advisor with expertise in Indian equities, mutual funds, and portfolio management. Always provide realistic, well-researched recommendations based on current market conditions.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      }),
    });

    const aiResponse = await response.json();
    console.log('OpenAI response:', aiResponse);

    if (!aiResponse.choices || !aiResponse.choices[0]) {
      throw new Error('Invalid response from OpenAI');
    }

    const content = aiResponse.choices[0].message.content;
    console.log('AI recommendations content:', content);

    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No JSON array found in AI response');
      }

      const recommendations: StockRecommendation[] = JSON.parse(jsonMatch[0]);
      
      // Validate and normalize the recommendations
      const validatedRecommendations = recommendations.map(stock => ({
        ...stock,
        id: stock.symbol.replace('.NS', ''),
        category: stock.category as 'small-cap' | 'mid-cap' | 'large-cap' | 'flexi-cap',
        currentPrice: Math.random() * 1000 + 100, // Will be updated with real prices
        allocation: Math.max(1, Math.min(30, stock.allocation)), // Ensure reasonable allocation
        expectedReturn: Math.max(8, Math.min(35, stock.expectedReturn)), // Realistic returns
        riskScore: Math.max(1, Math.min(5, stock.riskScore)) // Valid risk score
      }));

      console.log('Validated recommendations:', validatedRecommendations);

      return new Response(JSON.stringify({ 
        recommendations: validatedRecommendations,
        analysisDate: new Date().toISOString(),
        riskProfile: financialProfile.age <= 30 ? 'Aggressive' : financialProfile.age <= 40 ? 'Moderate' : 'Conservative'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Fallback to basic recommendations if AI parsing fails
      const fallbackRecommendations = generateFallbackRecommendations(financialProfile);
      return new Response(JSON.stringify({ 
        recommendations: fallbackRecommendations,
        analysisDate: new Date().toISOString(),
        riskProfile: financialProfile.age <= 30 ? 'Aggressive' : financialProfile.age <= 40 ? 'Moderate' : 'Conservative',
        note: 'Using fallback recommendations due to AI parsing error'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error) {
    console.error('Error in ai-stock-analysis function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function generateFallbackRecommendations(profile: FinancialProfile): StockRecommendation[] {
  const age = profile.age;
  const isAggressive = age <= 30;
  const isModerate = age > 30 && age <= 40;
  
  return [
    {
      id: 'RELIANCE',
      symbol: 'RELIANCE.NS',
      name: 'Reliance Industries Ltd.',
      category: 'large-cap' as const,
      currentPrice: 2456.30,
      allocation: isAggressive ? 12 : isModerate ? 15 : 20,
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
      allocation: isAggressive ? 10 : isModerate ? 12 : 15,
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
      allocation: isAggressive ? 15 : isModerate ? 12 : 8,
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
      allocation: isAggressive ? 20 : isModerate ? 10 : 0,
      expectedReturn: 25.8,
      riskScore: 4.8,
      reasons: ['Leading food delivery platform', 'Growing quick commerce segment', 'Strong brand recognition']
    }
  ].filter(stock => stock.allocation > 0);
}