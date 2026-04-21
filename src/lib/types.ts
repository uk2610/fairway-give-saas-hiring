export type PlanType = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "inactive";
export type WinnerTier = "jackpot" | "tier2" | "tier3";
export type ProofStatus = "pending" | "approved" | "rejected";

export type Charity = {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
};

export type Score = {
  id: string;
  value: number;
  score_date: string;
  created_at: string;
};

export type Draw = {
  id: string;
  draw_month: string;
  numbers: number[];
  created_at: string;
};

export type Winner = {
  id: string;
  draw_id: string;
  user_id: string;
  match_count: number;
  tier: WinnerTier;
  amount: number;
  proof_url: string | null;
  proof_status: ProofStatus;
  created_at: string;
};
