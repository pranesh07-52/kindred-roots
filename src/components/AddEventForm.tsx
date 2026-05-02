import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { appendEvent } from "@/lib/chain";
import type { EventType } from "@/lib/types";
import { useWallet } from "@/hooks/useWallet";
import { Plus } from "lucide-react";

interface Props {
  defaultProductId?: string;
  onAdded: () => void;
}

const EXAMPLE_DATA: Record<EventType, string> = {
  CollectionEvent: `{\n  "region": "Neemuch, MP",\n  "weight_kg": 18,\n  "harvestMethod": "hand-picked"\n}`,
  ProcessingStep: `{\n  "method": "shade-dried",\n  "duration_days": 7,\n  "facility": "Sunrise Agro"\n}`,
  QualityTest: `{\n  "moisture": 9.2,\n  "pesticideLevel": 0.004,\n  "passed": true\n}`,
};

export default function AddEventForm({ defaultProductId, onAdded }: Props) {
  const { address, signMessage } = useWallet();
  const [type, setType] = useState<EventType>("CollectionEvent");
  const [productId, setProductId] = useState(defaultProductId || "ASH-2025-001");
  const [productName, setProductName] = useState("Ashwagandha");
  const [actor, setActor] = useState("");
  const [latitude, setLatitude] = useState("24.4716");
  const [longitude, setLongitude] = useState("74.8707");
  const [dataJson, setDataJson] = useState(EXAMPLE_DATA.CollectionEvent);
  const [submitting, setSubmitting] = useState(false);

  function handleTypeChange(v: string) {
    const t = v as EventType;
    setType(t);
    setDataJson(EXAMPLE_DATA[t]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      let data: Record<string, string | number | boolean>;
      try {
        data = JSON.parse(dataJson);
      } catch {
        throw new Error("Data must be valid JSON");
      }
      const finalActor = address || actor;
      if (!finalActor) throw new Error("Provide an actor or connect a wallet");

      // Optional simulated signing
      if (address) {
        await signMessage(`Sign event ${type} for ${productId} at ${Date.now()}`);
      }

      const ev = await appendEvent({
        productId: productId.trim(),
        productName: productName.trim() || undefined,
        actor: finalActor,
        latitude: Number(latitude),
        longitude: Number(longitude),
        type,
        data,
      });
      toast.success("Event added to chain", {
        description: `${ev.type} • hash ${ev.hash.slice(0, 10)}…`,
      });
      onAdded();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" /> Add Event to Chain
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Event Type</Label>
            <Select value={type} onValueChange={handleTypeChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="CollectionEvent">Collection</SelectItem>
                <SelectItem value="ProcessingStep">Processing</SelectItem>
                <SelectItem value="QualityTest">Quality Test</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Product ID</Label>
            <Input value={productId} onChange={(e) => setProductId(e.target.value)} required maxLength={64} />
          </div>

          <div className="space-y-2">
            <Label>Product Name</Label>
            <Input value={productName} onChange={(e) => setProductName(e.target.value)} maxLength={120} />
          </div>

          <div className="space-y-2">
            <Label>Actor {address && <span className="text-xs text-muted-foreground">(wallet override)</span>}</Label>
            <Input
              value={address || actor}
              onChange={(e) => setActor(e.target.value)}
              placeholder="farmer:name or 0x…"
              disabled={!!address}
              maxLength={120}
            />
          </div>

          <div className="space-y-2">
            <Label>Latitude (8–35)</Label>
            <Input type="number" step="0.0001" value={latitude} onChange={(e) => setLatitude(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label>Longitude (68–97)</Label>
            <Input type="number" step="0.0001" value={longitude} onChange={(e) => setLongitude(e.target.value)} required />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <Label>Data (JSON)</Label>
            <Textarea value={dataJson} onChange={(e) => setDataJson(e.target.value)} className="font-mono text-xs min-h-[120px]" />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting ? "Adding…" : "Append to Chain"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
