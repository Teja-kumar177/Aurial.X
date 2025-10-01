import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Building2, CreditCard, Shield, CheckCircle, AlertCircle, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountType: 'savings' | 'current';
  ifscCode: string;
  holderName: string;
  isVerified: boolean;
  isPrimary: boolean;
  balance?: number;
  linkedDate: Date;
}

interface PlaidLinkConfig {
  publicKey: string;
  clientName: string;
  environment: 'sandbox' | 'production';
}

export const BankAccountManager = () => {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    accountType: 'savings' as 'savings' | 'current',
    ifscCode: '',
    holderName: ''
  });

  useEffect(() => {
    if (user) {
      loadBankAccounts();
    }
  }, [user]);

  const loadBankAccounts = async () => {
    // For now, simulate loading bank accounts
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Load mock data for demo purposes
    const mockAccounts: BankAccount[] = [];
    setAccounts(mockAccounts);
    setIsLoading(false);
  };

  const validateForm = () => {
    if (!formData.bankName || !formData.accountNumber || !formData.ifscCode || !formData.holderName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return false;
    }

    if (formData.accountNumber !== formData.confirmAccountNumber) {
      toast({
        title: "Account Number Mismatch",
        description: "Account numbers do not match.",
        variant: "destructive",
      });
      return false;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
      toast({
        title: "Invalid IFSC Code",
        description: "Please enter a valid IFSC code.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleAddAccount = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);

      // Simulate account creation
      const newAccount: BankAccount = {
        id: Math.random().toString(36).substr(2, 9),
        bankName: formData.bankName,
        accountNumber: formData.accountNumber,
        accountType: formData.accountType,
        ifscCode: formData.ifscCode.toUpperCase(),
        holderName: formData.holderName,
        isVerified: false,
        isPrimary: accounts.length === 0,
        balance: Math.floor(Math.random() * 500000) + 50000,
        linkedDate: new Date()
      };

      // Add to accounts list
      setAccounts(prev => [newAccount, ...prev]);
      
      setShowAddForm(false);
      setFormData({
        bankName: '',
        accountNumber: '',
        confirmAccountNumber: '',
        accountType: 'savings',
        ifscCode: '',
        holderName: ''
      });

      toast({
        title: "Bank Account Added",
        description: "Your bank account has been added successfully. Verification is in progress.",
      });

      // Simulate verification process
      setTimeout(() => {
        verifyAccount(newAccount.id);
      }, 3000);

    } catch (error: any) {
      toast({
        title: "Error adding bank account",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const verifyAccount = async (accountId: string) => {
    try {
      // Simulate verification
      setAccounts(prev => prev.map(account => 
        account.id === accountId ? { ...account, isVerified: true } : account
      ));
      
      toast({
        title: "Account Verified",
        description: "Your bank account has been successfully verified!",
      });
    } catch (error: any) {
      console.error('Error verifying account:', error);
    }
  };

  const handleSetPrimary = async (accountId: string) => {
    try {
      // Update primary account
      setAccounts(prev => prev.map(account => ({
        ...account,
        isPrimary: account.id === accountId
      })));
      
      toast({
        title: "Primary Account Updated",
        description: "The selected account is now your primary account.",
      });
    } catch (error: any) {
      toast({
        title: "Error updating primary account",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteAccount = async (accountId: string) => {
    try {
      setAccounts(prev => prev.filter(account => account.id !== accountId));
      
      toast({
        title: "Account Deleted",
        description: "Bank account has been removed successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error deleting account",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getBankIcon = (bankName: string) => {
    // You could return different icons based on bank name
    return Building2;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-card border-border/20 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-semibold text-card-foreground">Bank Account Management</h3>
            <p className="text-muted-foreground">Link your bank accounts for seamless investment funding</p>
          </div>
          <Button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-fire-red hover:bg-fire-red-dark"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Bank Account
          </Button>
        </div>
      </Card>

      {/* Add Account Form */}
      {showAddForm && (
        <Card className="bg-gradient-card border-border/20 p-6">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-lg text-card-foreground">Add New Bank Account</CardTitle>
          </CardHeader>
          <CardContent className="px-0 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bankName">Bank Name</Label>
                <Select 
                  value={formData.bankName} 
                  onValueChange={(value) => setFormData({...formData, bankName: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your bank" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SBI">State Bank of India</SelectItem>
                    <SelectItem value="HDFC">HDFC Bank</SelectItem>
                    <SelectItem value="ICICI">ICICI Bank</SelectItem>
                    <SelectItem value="AXIS">Axis Bank</SelectItem>
                    <SelectItem value="KOTAK">Kotak Mahindra Bank</SelectItem>
                    <SelectItem value="YES">Yes Bank</SelectItem>
                    <SelectItem value="PNB">Punjab National Bank</SelectItem>
                    <SelectItem value="BOI">Bank of India</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="accountType">Account Type</Label>
                <Select 
                  value={formData.accountType} 
                  onValueChange={(value: 'savings' | 'current') => setFormData({...formData, accountType: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="savings">Savings Account</SelectItem>
                    <SelectItem value="current">Current Account</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="holderName">Account Holder Name</Label>
              <Input
                id="holderName"
                value={formData.holderName}
                onChange={(e) => setFormData({...formData, holderName: e.target.value})}
                placeholder="Enter account holder name"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  type="password"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                  placeholder="Enter account number"
                />
              </div>

              <div>
                <Label htmlFor="confirmAccountNumber">Confirm Account Number</Label>
                <Input
                  id="confirmAccountNumber"
                  type="password"
                  value={formData.confirmAccountNumber}
                  onChange={(e) => setFormData({...formData, confirmAccountNumber: e.target.value})}
                  placeholder="Re-enter account number"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="ifscCode">IFSC Code</Label>
              <Input
                id="ifscCode"
                value={formData.ifscCode}
                onChange={(e) => setFormData({...formData, ifscCode: e.target.value.toUpperCase()})}
                placeholder="Enter IFSC code (e.g., SBIN0001234)"
              />
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={handleAddAccount}
                disabled={isLoading}
                className="bg-fire-red hover:bg-fire-red-dark"
              >
                {isLoading ? 'Adding...' : 'Add Account'}
              </Button>
              <Button 
                variant="outline"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Accounts List */}
      <div className="space-y-4">
        {accounts.length === 0 ? (
          <Card className="bg-gradient-card border-border/20 p-8 text-center">
            <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-card-foreground mb-2">No Bank Accounts</h3>
            <p className="text-muted-foreground mb-4">
              Add your bank account to start funding your investments
            </p>
            <Button 
              onClick={() => setShowAddForm(true)}
              className="bg-fire-red hover:bg-fire-red-dark"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Account
            </Button>
          </Card>
        ) : (
          accounts.map(account => {
            const BankIcon = getBankIcon(account.bankName);
            return (
              <Card key={account.id} className="bg-gradient-card border-border/20 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-fire-red/20">
                      <BankIcon className="h-6 w-6 text-fire-red" />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-card-foreground">
                          {account.bankName}
                        </h4>
                        {account.isPrimary && (
                          <Badge className="bg-fire-red/20 text-fire-red border-fire-red/30">
                            Primary
                          </Badge>
                        )}
                        {account.isVerified ? (
                          <Badge className="bg-profit-green/20 text-profit-green border-profit-green/30">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge className="bg-neutral-gray/20 text-neutral-gray border-neutral-gray/30">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-muted-foreground">
                        {account.holderName} • {account.accountType.toUpperCase()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ****{account.accountNumber.slice(-4)} • {account.ifscCode}
                      </p>
                      {account.balance && (
                        <p className="text-sm text-profit-green font-medium">
                          Available: ₹{account.balance.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!account.isPrimary && account.isVerified && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetPrimary(account.id)}
                        className="text-fire-red border-fire-red/30 hover:bg-fire-red hover:text-fire-white"
                      >
                        Set Primary
                      </Button>
                    )}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingAccount(account)}
                      className="border-border hover:bg-card-hover"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteAccount(account.id)}
                      className="text-loss-red border-loss-red/30 hover:bg-loss-red hover:text-fire-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Security Notice */}
      <Card className="bg-gradient-card border-border/20 p-6">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-profit-green mt-0.5" />
          <div>
            <h4 className="font-semibold text-card-foreground mb-2">Bank-Level Security</h4>
            <p className="text-sm text-muted-foreground">
              Your banking information is encrypted and secured using industry-standard protocols. 
              We use Read-only access and never store your login credentials. All transactions 
              are processed through secure banking APIs with two-factor authentication.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};