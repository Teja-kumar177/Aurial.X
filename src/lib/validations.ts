import { z } from "zod";

export const fireDataSchema = z.object({
  inHandSalary: z.number()
    .min(1000, "Salary must be at least ₹1,000")
    .max(100000000, "Salary seems unrealistic")
    .int("Salary must be a whole number"),
  
  isMarried: z.boolean(),
  
  spouseSalary: z.number()
    .min(0, "Spouse salary cannot be negative")
    .max(100000000, "Spouse salary seems unrealistic")
    .int("Spouse salary must be a whole number"),
  
  currentEMIs: z.number()
    .min(0, "EMIs cannot be negative")
    .max(10000000, "EMI amount seems unrealistic")
    .int("EMI must be a whole number"),
  
  age: z.number()
    .min(18, "You must be at least 18 years old")
    .max(100, "Age cannot exceed 100 years")
    .int("Age must be a whole number"),
  
  investmentYears: z.number()
    .min(1, "Investment period must be at least 1 year")
    .max(50, "Investment period cannot exceed 50 years")
    .int("Investment years must be a whole number"),
  
  annualStepUp: z.number()
    .min(0, "Step up cannot be negative")
    .max(50, "Step up percentage seems unrealistic")
    .int("Step up percentage must be a whole number"),
  
  fireNumber: z.number()
    .min(100000, "FIRE number must be at least ₹1,00,000")
    .max(10000000000, "FIRE number seems unrealistic")
});

export type FireDataValidated = z.infer<typeof fireDataSchema>;

export const validateFireData = (data: any): { success: boolean; data?: FireDataValidated; errors?: string[] } => {
  try {
    const validatedData = fireDataSchema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      return { success: false, errors };
    }
    return { success: false, errors: ["Unknown validation error"] };
  }
};