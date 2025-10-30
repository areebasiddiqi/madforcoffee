import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ReviewDialog } from "@/components/ReviewDialog";
import { toast } from "@/hooks/use-toast";
import {
  Star,
  Cake,
  Crown,
  Gift,
  TrendingUp,
  Award,
  Loader2,
  Sparkles,
} from "lucide-react";

type RewardsAccount = {
  id: string;
  points_balance: number;
  lifetime_points: number;
  tier: 'sweet_start' | 'chocolate_lover' | 'cocoa_royalty';
  created_at: string;
};

type RewardItem = {
  id: string;
  name: string;
  description: string;
  points_cost: number;
  reward_type: string;
  is_active: boolean;
};

type Transaction = {
  id: string;
  points_change: number;
  transaction_type: string;
  description: string;
  created_at: string;
};

const Rewards = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [account, setAccount] = useState<RewardsAccount | null>(null);
  const [catalog, setCatalog] = useState<RewardItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReward, setSelectedReward] = useState<RewardItem | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchRewardsData();
    
    // Show review dialog after 1 second when page loads from notification
    setTimeout(() => {
      setShowReviewDialog(true);
    }, 1000);
  }, [user, navigate]);

  const fetchRewardsData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Fetch or create rewards account
      let { data: accountData, error: accountError } = await supabase
        .from('rewards_accounts')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (accountError && accountError.code === 'PGRST116') {
        // Account doesn't exist, create it
        const { data: newAccount, error: createError } = await supabase
          .from('rewards_accounts')
          .insert({ user_id: user.id })
          .select()
          .single();

        if (createError) throw createError;
        accountData = newAccount;
      } else if (accountError) {
        throw accountError;
      }

      setAccount(accountData);

      // Fetch rewards catalog
      const { data: catalogData, error: catalogError } = await supabase
        .from('rewards_catalog')
        .select('*')
        .eq('is_active', true)
        .order('points_cost', { ascending: true });

      if (catalogError) throw catalogError;
      setCatalog(catalogData || []);

      // Fetch recent transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('rewards_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (transactionsError) throw transactionsError;
      setTransactions(transactionsData || []);

    } catch (error) {
      console.error('Error fetching rewards data:', error);
      toast({
        title: "Error",
        description: "Failed to load rewards data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!selectedReward || !user) return;

    setIsRedeeming(true);
    try {
      const { error } = await supabase.rpc('redeem_points', {
        p_user_id: user.id,
        p_points_cost: selectedReward.points_cost,
        p_description: `Redeemed: ${selectedReward.name}`
      });

      if (error) throw error;

      toast({
        title: "Reward Redeemed!",
        description: `You've redeemed ${selectedReward.name}`,
      });

      setSelectedReward(null);
      fetchRewardsData();
    } catch (error: any) {
      console.error('Error redeeming reward:', error);
      toast({
        title: "Redemption Failed",
        description: error.message || "Failed to redeem reward",
        variant: "destructive",
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  const getTierInfo = (tier: string) => {
    const tiers = {
      sweet_start: {
        name: "Sweet Start",
        icon: Star,
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
        nextTier: "Chocolate Lover",
        pointsNeeded: 200,
      },
      chocolate_lover: {
        name: "Chocolate Lover",
        icon: Cake,
        color: "text-[hsl(var(--chocolate-medium))]",
        bgColor: "bg-orange-100",
        nextTier: "Cocoa Royalty",
        pointsNeeded: 500,
      },
      cocoa_royalty: {
        name: "Cocoa Royalty",
        icon: Crown,
        color: "text-[hsl(var(--chocolate-dark))]",
        bgColor: "bg-amber-100",
        nextTier: null,
        pointsNeeded: null,
      },
    };
    return tiers[tier as keyof typeof tiers] || tiers.sweet_start;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--chocolate-dark))]" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p>Unable to load rewards account</p>
        </Card>
      </div>
    );
  }

  const tierInfo = getTierInfo(account.tier);
  const TierIcon = tierInfo.icon;
  const progressToNext = tierInfo.pointsNeeded
    ? (account.lifetime_points / tierInfo.pointsNeeded) * 100
    : 100;

  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[hsl(var(--chocolate-dark))] mb-2">
            My Rewards
          </h1>
          <p className="text-muted-foreground">
            Earn points with every purchase and redeem for sweet rewards!
          </p>
        </div>

        {/* Points Balance & Tier */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Points Balance */}
          <Card className="bg-gradient-chocolate text-primary-foreground">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-black">
                <Sparkles className="h-5 w-5" />
                Available Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-bold mb-2 text-black">
                {account.points_balance}
              </div>
              <p className="text-sm opacity-90 text-black">
                Lifetime Points: {account.lifetime_points}
              </p>
            </CardContent>
          </Card>

          {/* Current Tier */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Current Tier
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-3 rounded-full ${tierInfo.bgColor}`}>
                  <TierIcon className={`h-6 w-6 ${tierInfo.color}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold">{tierInfo.name}</div>
                  {tierInfo.nextTier && (
                    <p className="text-sm text-muted-foreground">
                      {tierInfo.pointsNeeded! - account.lifetime_points} points to {tierInfo.nextTier}
                    </p>
                  )}
                </div>
              </div>
              {tierInfo.nextTier && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.min(progressToNext, 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-gradient-chocolate h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(progressToNext, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Rewards Catalog */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Available Rewards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {catalog.map((reward) => (
                <Card
                  key={reward.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    account.points_balance < reward.points_cost
                      ? 'opacity-50'
                      : 'hover:border-[hsl(var(--chocolate-medium))]'
                  }`}
                  onClick={() => {
                    if (account.points_balance >= reward.points_cost) {
                      setSelectedReward(reward);
                    }
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold">{reward.name}</h3>
                      <Badge variant="secondary">
                        {reward.points_cost} pts
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {reward.description}
                    </p>
                    <Button
                      variant={account.points_balance >= reward.points_cost ? "chocolate" : "outline"}
                      size="sm"
                      className="w-full"
                      disabled={account.points_balance < reward.points_cost}
                    >
                      {account.points_balance >= reward.points_cost ? 'Redeem' : 'Not Enough Points'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No transactions yet. Start earning points by placing orders!
              </p>
            ) : (
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex justify-between items-center p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(transaction.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={transaction.points_change > 0 ? "default" : "secondary"}
                      className={transaction.points_change > 0 ? "bg-green-600" : ""}
                    >
                      {transaction.points_change > 0 ? '+' : ''}{transaction.points_change} pts
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Redemption Dialog */}
        <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Redeem Reward</DialogTitle>
              <DialogDescription>
                Are you sure you want to redeem this reward?
              </DialogDescription>
            </DialogHeader>
            {selectedReward && (
              <div className="py-4">
                <h3 className="font-semibold text-lg mb-2">{selectedReward.name}</h3>
                <p className="text-muted-foreground mb-4">{selectedReward.description}</p>
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span>Cost:</span>
                  <Badge variant="secondary">{selectedReward.points_cost} points</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg mt-2">
                  <span>Your Balance After:</span>
                  <Badge>{account.points_balance - selectedReward.points_cost} points</Badge>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedReward(null)}>
                Cancel
              </Button>
              <Button
                variant="chocolate"
                onClick={handleRedeem}
                disabled={isRedeeming}
              >
                {isRedeeming ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Redeeming...
                  </>
                ) : (
                  'Confirm Redemption'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Review Dialog */}
        <ReviewDialog 
          open={showReviewDialog} 
          onOpenChange={setShowReviewDialog}
        />
      </div>
    </div>
  );
};

export default Rewards;
