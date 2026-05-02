import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout, Boxes, Activity, AlertTriangle } from "lucide-react";
import type { ChainState } from "@/lib/chain";

interface Props {
  state: ChainState;
}

const items = [
  { key: "products", label: "Total Products", icon: Boxes, color: "text-primary" },
  { key: "events", label: "Total Events", icon: Activity, color: "text-accent" },
  { key: "verified", label: "Verified Batches", icon: Sprout, color: "text-success" },
  { key: "recalls", label: "Recalled", icon: AlertTriangle, color: "text-destructive" },
] as const;

export default function StatsCards({ state }: Props) {
  const productIds = Array.from(new Set(state.events.map((e) => e.productId)));
  const verified = productIds.filter((pid) =>
    state.events.some((e) => e.productId === pid && e.type === "QualityTest" && e.data.passed === true)
  ).length;
  const recalls = Object.values(state.products).filter((p) => p.recalled).length;

  const values: Record<string, number> = {
    products: productIds.length,
    events: state.events.length,
    verified,
    recalls,
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <Card key={it.key} className="shadow-soft border-border/60">
            <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {it.label}
              </CardTitle>
              <Icon className={`h-5 w-5 ${it.color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold tabular-nums font-serif">
                {values[it.key]}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
