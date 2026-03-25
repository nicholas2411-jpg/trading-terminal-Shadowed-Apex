import { AuthGuard } from "@/components/auth/AuthGuard";
import { HeatmapPanel } from "@/components/HeatmapPanel";

export default function HeatmapPage() {
  return (
    <AuthGuard>
      <HeatmapPanel />
    </AuthGuard>
  );
}
