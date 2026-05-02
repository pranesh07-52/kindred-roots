import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { recallProduct, unrecallProduct } from "@/lib/chain";
import type { ProductMeta } from "@/lib/types";
import { toast } from "sonner";

interface Props {
  product: ProductMeta | undefined;
  productId: string;
  onChange: () => void;
}

export default function RecallPanel({ product, productId, onChange }: Props) {
  const [reason, setReason] = useState("");

  if (!productId) return null;

  if (product?.recalled) {
    return (
      <Card className="shadow-soft border-destructive/40 bg-destructive/5">
        <CardHeader>
          <CardTitle className="font-serif flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" /> Recall Active
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">
            This product has been recalled. No further events can be appended.
          </p>
          {product.recallReason && (
            <div className="rounded-md bg-background p-3 text-sm">
              <span className="font-medium">Reason: </span>{product.recallReason}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={() => { unrecallProduct(productId); onChange(); toast.success("Recall lifted"); }}>
            Lift recall
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" /> Recall Simulation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Label>Reason</Label>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Failed pesticide retest" maxLength={200} />
        </div>
        <Button
          variant="destructive"
          onClick={() => {
            if (!reason.trim()) { toast.error("Provide a recall reason"); return; }
            recallProduct(productId, reason.trim());
            onChange();
            toast.warning("Product recalled");
            setReason("");
          }}
        >
          Mark as faulty
        </Button>
      </CardContent>
    </Card>
  );
}
