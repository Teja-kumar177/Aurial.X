import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Brain, ArrowRight, Calculator, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { validateFireData } from "@/lib/validations";

interface QuestionnaireData {
  inHandSalary: number;
  isMarried: boolean;
  spouseSalary: number;
  currentEMIs: number;
  age: number;
  investmentYears: number;
  annualStepUp: number;
}

export const AIQuestionnaire = ({ onComplete }: { onComplete: (data: QuestionnaireData & { fireNumber: number }) => void }) => {
  const [step, setStep] = useState(1);
  const [hasEMIs, setHasEMIs] = useState<string>("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [data, setData] = useState<QuestionnaireData>({
    inHandSalary: 0,
    isMarried: false,
    spouseSalary: 0,
    currentEMIs: 0,
    age: 25,
    investmentYears: 25,
    annualStepUp: 10
  });
  const { toast } = useToast();

  const totalSteps = 6;
  const progress = (step / totalSteps) * 100;

  const calculateFireNumber = () => {
    const totalIncome = data.inHandSalary + (data.isMarried ? data.spouseSalary : 0);
    const netIncome = totalIncome - data.currentEMIs;
    const annualExpenses = netIncome * 12 * 0.7; // Assuming 70% of income for expenses
    
    // FIRE number calculation with inflation (6%) and 15% buffer
    const inflationRate = 0.06;
    const yearsToRetirement = data.investmentYears;
    const futureExpenses = annualExpenses * Math.pow(1 + inflationRate, yearsToRetirement);
    const fireNumber = futureExpenses * 25 * 1.15; // 4% rule with 15% buffer
    
    return Math.round(fireNumber);
  };

  const validateCurrentStep = (): boolean => {
    const errors: string[] = [];
    
    switch (step) {
      case 1:
        if (data.inHandSalary < 1000) errors.push("Please enter a valid salary (minimum ₹1,000)");
        if (data.inHandSalary > 100000000) errors.push("Salary amount seems unrealistic");
        break;
      case 2:
        if (data.isMarried && data.spouseSalary < 0) errors.push("Spouse salary cannot be negative");
        if (data.spouseSalary > 100000000) errors.push("Spouse salary seems unrealistic");
        break;
      case 3:
        if (hasEMIs === "yes" && data.currentEMIs <= 0) errors.push("Please enter a valid EMI amount");
        if (data.currentEMIs > 10000000) errors.push("EMI amount seems unrealistic");
        break;
      case 4:
        if (data.age < 18) errors.push("You must be at least 18 years old");
        if (data.age > 100) errors.push("Age cannot exceed 100 years");
        break;
      case 5:
        if (data.investmentYears < 1) errors.push("Investment period must be at least 1 year");
        if (data.investmentYears > 50) errors.push("Investment period cannot exceed 50 years");
        if (data.age + data.investmentYears > 100) errors.push("Total age + investment years cannot exceed 100");
        break;
      case 6:
        if (data.annualStepUp > 50) errors.push("Step up percentage seems unrealistic");
        break;
    }
    
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) {
      toast({
        title: "Please fix the errors",
        description: validationErrors.join(", "),
        variant: "destructive",
      });
      return;
    }

    if (step < totalSteps) {
      setStep(step + 1);
      setValidationErrors([]);
    } else {
      const fireNumber = calculateFireNumber();
      const finalData = { ...data, fireNumber };
      
      // Final validation
      const validation = validateFireData(finalData);
      if (!validation.success) {
        toast({
          title: "Validation Error",
          description: validation.errors?.join(", "),
          variant: "destructive",
        });
        return;
      }
      
      onComplete(finalData);
      toast({
        title: "Analysis Complete!",
        description: `Your FIRE number has been calculated: ₹${fireNumber.toLocaleString()}`,
      });
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Brain className="h-12 w-12 text-fire-red mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-card-foreground mb-2">Let's Analyze Your Financial Profile</h2>
              <p className="text-muted-foreground">I'll ask you a few questions to calculate your FIRE number</p>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="salary">What's your monthly in-hand salary? (₹)</Label>
                <Input
                  id="salary"
                  type="number"
                  value={data.inHandSalary || ""}
                  onChange={(e) => setData({ ...data, inHandSalary: Number(e.target.value) })}
                  placeholder="e.g., 75000"
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-card-foreground">Marital Status & Combined Income</h2>
            <div className="space-y-4">
              <div>
                <Label>Are you married?</Label>
                <Select onValueChange={(value) => setData({ ...data, isMarried: value === "yes" })}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {data.isMarried && (
                <div>
                  <Label htmlFor="spouseSalary">Spouse's monthly in-hand salary (₹)</Label>
                  <Input
                    id="spouseSalary"
                    type="number"
                    value={data.spouseSalary || ""}
                    onChange={(e) => setData({ ...data, spouseSalary: Number(e.target.value) })}
                    placeholder="e.g., 65000"
                    className="mt-2"
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-card-foreground">Current Financial Obligations</h2>
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Do you have any EMIs or loans?</Label>
                <RadioGroup 
                  value={hasEMIs} 
                  onValueChange={(value) => {
                    setHasEMIs(value);
                    if (value === "no") {
                      setData({ ...data, currentEMIs: 0 });
                    }
                  }}
                  className="mt-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="no-emis" />
                    <Label htmlFor="no-emis" className="cursor-pointer">
                      No, I don't have any EMIs or loans
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="has-emis" />
                    <Label htmlFor="has-emis" className="cursor-pointer">
                      Yes, I have EMIs/loans
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              
              {hasEMIs === "yes" && (
                <div>
                  <Label htmlFor="emis">Monthly EMIs & Loan Payments (₹)</Label>
                  <Input
                    id="emis"
                    type="number"
                    value={data.currentEMIs || ""}
                    onChange={(e) => setData({ ...data, currentEMIs: Number(e.target.value) })}
                    placeholder="e.g., 25000"
                    className="mt-2"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Include home loans, car loans, personal loans, credit card EMIs, etc.
                  </p>
                </div>
              )}
              
              {hasEMIs === "no" && (
                <div className="p-4 bg-profit-green/10 border border-profit-green/20 rounded-lg">
                  <p className="text-sm text-profit-green font-medium">
                    Great! Having no EMIs means more money available for investments towards your FIRE goal.
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-card-foreground">Age & Investment Timeline</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="age">Your current age</Label>
                <Input
                  id="age"
                  type="number"
                  value={data.age || ""}
                  onChange={(e) => setData({ ...data, age: Number(e.target.value) })}
                  placeholder="e.g., 28"
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-card-foreground">Investment Duration</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="years">How many years will you continuously invest?</Label>
                <Input
                  id="years"
                  type="number"
                  value={data.investmentYears || ""}
                  onChange={(e) => setData({ ...data, investmentYears: Number(e.target.value) })}
                  placeholder="e.g., 25"
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-2">
                  This determines your target retirement age: {data.age + data.investmentYears} years
                </p>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-card-foreground">Investment Growth Strategy</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="stepup">Annual step-up in investments (%)</Label>
                <Input
                  id="stepup"
                  type="number"
                  value={data.annualStepUp || ""}
                  onChange={(e) => setData({ ...data, annualStepUp: Number(e.target.value) })}
                  placeholder="e.g., 10"
                  className="mt-2"
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Increase your investment amount by this percentage annually
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-primary p-4 flex items-center justify-center">
      <Card className="w-full max-w-2xl bg-gradient-card border-border/20 p-8 backdrop-blur-sm">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">Step {step} of {totalSteps}</span>
            <span className="text-sm text-fire-red font-semibold">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {validationErrors.length > 0 && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {validationErrors.map((error, index) => (
                <div key={index}>{error}</div>
              ))}
            </AlertDescription>
          </Alert>
        )}

        {renderStep()}

        <div className="flex justify-between mt-8">
          <Button
            onClick={handlePrevious}
            disabled={step === 1}
            variant="outline"
            className="border-border"
          >
            Previous
          </Button>
          <Button
            onClick={handleNext}
            className="bg-fire-red hover:bg-fire-red-dark text-fire-white"
          >
            {step === totalSteps ? (
              <>
                <Calculator className="w-4 h-4 mr-2" />
                Calculate FIRE Number
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};