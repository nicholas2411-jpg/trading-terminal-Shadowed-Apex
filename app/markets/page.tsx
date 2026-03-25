import { AuthGuard } from "@/components/auth/AuthGuard";
import { MarketsDashboard } from "@/components/markets/MarketsDashboard";

export default function MarketsPage() {
  return (
    <AuthGuard>
      <MarketsDashboard />
    </AuthGuard>
  );
}
