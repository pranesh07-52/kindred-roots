import { Sprout, Cog, FlaskConical, MapPin, Clock, User } from "lucide-react";
import type { ChainEvent, EventType } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

const ICONS: Record<EventType, typeof Sprout> = {
  CollectionEvent: Sprout,
  ProcessingStep: Cog,
  QualityTest: FlaskConical,
};

const COLORS: Record<EventType, string> = {
  CollectionEvent: "bg-success text-success-foreground",
  ProcessingStep: "bg-accent text-accent-foreground",
  QualityTest: "bg-primary text-primary-foreground",
};

interface Props {
  events: ChainEvent[];
}

export default function EventTimeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No events yet for this product.
      </div>
    );
  }
  return (
    <div className="relative pl-8">
      <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />
      <div className="space-y-6">
        {events.map((e) => {
          const Icon = ICONS[e.type];
          return (
            <div key={e.id} className="relative">
              <div className={`absolute -left-8 top-1 grid place-items-center h-7 w-7 rounded-full ${COLORS[e.type]} ring-4 ring-background shadow-soft`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-xl border border-border bg-card shadow-soft p-4 hover:shadow-elegant transition-shadow">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="secondary" className="font-medium">{e.type}</Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {new Date(e.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <User className="h-3.5 w-3.5" />
                    <span className="font-mono text-xs truncate" title={e.actor}>{e.actor}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="text-xs">{e.latitude.toFixed(4)}, {e.longitude.toFixed(4)}</span>
                  </div>
                </div>
                {Object.keys(e.data).length > 0 && (
                  <div className="mt-3 grid sm:grid-cols-2 gap-2">
                    {Object.entries(e.data).map(([k, v]) => (
                      <div key={k} className="rounded-md bg-muted px-2.5 py-1.5">
                        <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{k}</div>
                        <div className="text-sm font-medium">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-border/60 grid sm:grid-cols-2 gap-1 text-[10px] font-mono text-muted-foreground">
                  <div className="truncate" title={e.hash}>hash: {e.hash}</div>
                  <div className="truncate" title={e.previousHash}>prev: {e.previousHash}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
