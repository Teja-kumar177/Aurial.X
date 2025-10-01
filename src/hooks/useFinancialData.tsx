import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { FireDataValidated } from '@/lib/validations';
import { useToast } from './use-toast';

interface FinancialProfile {
  id: string;
  user_id: string;
  in_hand_salary: number;
  is_married: boolean;
  spouse_salary: number;
  current_emis: number;
  age: number;
  investment_years: number;
  annual_step_up: number;
  fire_number: number;
  created_at: string;
  updated_at: string;
}

export function useFinancialData() {
  const [financialProfile, setFinancialProfile] = useState<FinancialProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchFinancialProfile = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('financial_profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setFinancialProfile(data);
    } catch (error: any) {
      toast({
        title: "Error loading financial data",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveFinancialProfile = async (data: FireDataValidated) => {
    if (!user) return;

    setLoading(true);
    try {
      const profileData = {
        user_id: user.id,
        in_hand_salary: data.inHandSalary,
        is_married: data.isMarried,
        spouse_salary: data.spouseSalary,
        current_emis: data.currentEMIs,
        age: data.age,
        investment_years: data.investmentYears,
        annual_step_up: data.annualStepUp,
        fire_number: data.fireNumber,
      };

      let result;
      if (financialProfile) {
        // Update existing profile
        result = await supabase
          .from('financial_profiles')
          .update(profileData)
          .eq('id', financialProfile.id)
          .select()
          .single();
      } else {
        // Create new profile
        result = await supabase
          .from('financial_profiles')
          .insert(profileData)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      setFinancialProfile(result.data);
      toast({
        title: "Financial data saved",
        description: "Your FIRE calculation has been saved securely.",
      });

      return result.data;
    } catch (error: any) {
      toast({
        title: "Error saving financial data",
        description: error.message,
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFinancialProfile();
    }
  }, [user]);

  return {
    financialProfile,
    loading,
    saveFinancialProfile,
    refreshFinancialProfile: fetchFinancialProfile,
  };
}