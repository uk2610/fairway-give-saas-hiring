import { PlanType, WinnerTier } from "@/lib/types";

export function getPlanExpiry(planType: PlanType): string {
  const date = new Date();
  if (planType === "monthly") {
    date.setMonth(date.getMonth() + 1);
  } else {
    date.setFullYear(date.getFullYear() + 1);
  }
  return date.toISOString().slice(0, 10);
}

export function getMonthStartISO(input = new Date()): string {
  return new Date(input.getFullYear(), input.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
}

export function generateUniqueDrawNumbers(): number[] {
  const values = new Set<number>();
  while (values.size < 5) {
    values.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(values).sort((a, b) => a - b);
}

export function computeMatchCount(playerNumbers: number[], drawNumbers: number[]): number {
  const drawSet = new Set(drawNumbers);
  return playerNumbers.reduce((count, number) => {
    return drawSet.has(number) ? count + 1 : count;
  }, 0);
}

export function tierFromMatchCount(matchCount: number): WinnerTier | null {
  if (matchCount === 5) {
    return "jackpot";
  }
  if (matchCount === 4) {
    return "tier2";
  }
  if (matchCount === 3) {
    return "tier3";
  }
  return null;
}

export function amountFromTier(tier: WinnerTier): number {
  if (tier === "jackpot") {
    return 10000;
  }
  if (tier === "tier2") {
    return 500;
  }
  return 100;
}
