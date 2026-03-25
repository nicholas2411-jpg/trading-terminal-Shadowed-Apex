import { AuthGuard } from "@/components/auth/AuthGuard";
import { PortfolioPanel } from "@/components/PortfolioPanel";

export default function PortfolioPage() {
  return (
    <AuthGuard>
      <PortfolioPanel />
    </AuthGuard>
  );
}
