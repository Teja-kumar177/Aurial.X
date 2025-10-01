import { useState, useEffect } from "react";
import { FireHero } from "@/components/FireHero";
import { AIQuestionnaire } from "@/components/AIQuestionnaire";
import { FireDashboard } from "@/components/FireDashboard";
import { useAuth } from "@/hooks/useAuth";
import { useFinancialData } from "@/hooks/useFinancialData";
import { validateFireData, FireDataValidated } from "@/lib/validations";
import { useToast } from "@/hooks/use-toast";

type AppState = "hero" | "questionnaire" | "dashboard";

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

const Index = () => {
  const [appState, setAppState] = useState<AppState>("hero");
  const [fireData, setFireData] = useState<FireData | null>(null);
  const { user } = useAuth();
  const { financialProfile, saveFinancialProfile, loading } = useFinancialData();
  const { toast } = useToast();

  // Load existing financial data on component mount
  useEffect(() => {
    if (financialProfile) {
      const loadedData: FireData = {
        inHandSalary: financialProfile.in_hand_salary,
        isMarried: financialProfile.is_married,
        spouseSalary: financialProfile.spouse_salary,
        currentEMIs: financialProfile.current_emis,
        age: financialProfile.age,
        investmentYears: financialProfile.investment_years,
        annualStepUp: financialProfile.annual_step_up,
        fireNumber: financialProfile.fire_number,
      };
      setFireData(loadedData);
      setAppState("dashboard");
    }
  }, [financialProfile]);

  const handleStartJourney = () => {
    setAppState("questionnaire");
  };

  const handleQuestionnaireComplete = async (data: FireData) => {
    // Validate data before saving
    const validation = validateFireData(data);
    
    if (!validation.success) {
      toast({
        title: "Invalid data",
        description: validation.errors?.join(", "),
        variant: "destructive",
      });
      return;
    }

    try {
      await saveFinancialProfile(validation.data!);
      setFireData(data);
      setAppState("dashboard");
    } catch (error) {
      // Error is already handled in the hook
      console.error("Failed to save financial data:", error);
    }
  };

  const handleBackToHero = () => {
    setAppState("hero");
    setFireData(null);
  };

  if (appState === "questionnaire") {
    return <AIQuestionnaire onComplete={handleQuestionnaireComplete} />;
  }

  if (appState === "dashboard" && fireData) {
    return <FireDashboard data={fireData} onBackToHero={handleBackToHero} />;
  }

  return <FireHero onStartJourney={handleStartJourney} user={user} />;
};

export default Index;
