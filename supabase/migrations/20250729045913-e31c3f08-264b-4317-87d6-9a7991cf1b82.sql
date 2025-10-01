-- Create user profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  display_name TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create financial profiles table for FIRE data
CREATE TABLE public.financial_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  in_hand_salary INTEGER NOT NULL,
  is_married BOOLEAN NOT NULL DEFAULT false,
  spouse_salary INTEGER DEFAULT 0,
  current_emis INTEGER NOT NULL DEFAULT 0,
  age INTEGER NOT NULL,
  investment_years INTEGER NOT NULL,
  annual_step_up INTEGER NOT NULL,
  fire_number BIGINT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create investment portfolios table
CREATE TABLE public.investment_portfolios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  financial_profile_id UUID NOT NULL REFERENCES public.financial_profiles(id) ON DELETE CASCADE,
  small_cap INTEGER NOT NULL DEFAULT 0,
  mid_cap INTEGER NOT NULL DEFAULT 0,
  large_cap INTEGER NOT NULL DEFAULT 0,
  debt INTEGER NOT NULL DEFAULT 0,
  international INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_portfolios ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create RLS policies for financial profiles
CREATE POLICY "Users can view their own financial data" 
ON public.financial_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own financial data" 
ON public.financial_profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own financial data" 
ON public.financial_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own financial data" 
ON public.financial_profiles 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create RLS policies for investment portfolios
CREATE POLICY "Users can view their own portfolios" 
ON public.investment_portfolios 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.financial_profiles fp 
    WHERE fp.id = financial_profile_id 
    AND fp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create their own portfolios" 
ON public.investment_portfolios 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.financial_profiles fp 
    WHERE fp.id = financial_profile_id 
    AND fp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their own portfolios" 
ON public.investment_portfolios 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.financial_profiles fp 
    WHERE fp.id = financial_profile_id 
    AND fp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete their own portfolios" 
ON public.investment_portfolios 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.financial_profiles fp 
    WHERE fp.id = financial_profile_id 
    AND fp.user_id = auth.uid()
  )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_financial_profiles_updated_at
  BEFORE UPDATE ON public.financial_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investment_portfolios_updated_at
  BEFORE UPDATE ON public.investment_portfolios
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();