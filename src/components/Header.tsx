import { Leaf, Wallet, ShieldCheck, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet, shortAddr } from "@/hooks/useWallet";
import { toast } from "sonner";

interface Props {
  active: string;
  onChange: (tab: string) => void;
}

const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "trace", label: "Product Traceability" },
  { id: "map", label: "Map View" },
];

export default function Header({ active, onChange }: Props) {
  const { address, connect, disconnect, connecting } = useWallet();

  async function handleConnect() {
    try {
      const a = await connect();
      if (a) toast.success("Wallet connected", { description: shortAddr(a) });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container flex flex-wrap items-center gap-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="grid place-items-center h-10 w-10 rounded-xl bg-gradient-primary text-primary-foreground shadow-soft">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-serif font-bold leading-none">Arogya-Trace</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Ayurvedic herb traceability</p>
          </div>
        </div>

        <nav className="ml-2 hidden md:flex items-center gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                active === t.id
                  ? "bg-primary text-primary-foreground shadow-soft"
                  : "text-foreground/70 hover:text-foreground hover:bg-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
            <span>Immutable chain</span>
          </div>
          {address ? (
            <div className="flex items-center gap-2">
              <div className="px-3 py-2 rounded-full bg-muted text-sm font-mono">
                {shortAddr(address)}
              </div>
              <Button size="icon" variant="ghost" onClick={disconnect} title="Disconnect">
                <Power className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button onClick={handleConnect} disabled={connecting} className="rounded-full">
              <Wallet className="h-4 w-4 mr-2" />
              {connecting ? "Connecting…" : "Connect Wallet"}
            </Button>
          )}
        </div>
      </div>

      <nav className="md:hidden border-t border-border bg-background/60">
        <div className="container flex gap-1 py-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${
                active === t.id
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/70 hover:bg-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
