import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import StatsCards from "@/components/StatsCards";
import AddEventForm from "@/components/AddEventForm";
import EventTimeline from "@/components/EventTimeline";
import MapView from "@/components/MapView";
import ProductQR from "@/components/ProductQR";
import RecallPanel from "@/components/RecallPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getState, getAllProductIds, seedDemoIfEmpty, verifyChain, clearAll } from "@/lib/chain";
import type { ChainState } from "@/lib/chain";
import { Search, RefreshCw, AlertTriangle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [tab, setTab] = useState<string>("dashboard");
  const [state, setState] = useState<ChainState>({ events: [], products: {} });
  const [search, setSearch] = useState("");
  const [productId, setProductId] = useState("");
  const [chainStatus, setChainStatus] = useState<"unknown" | "valid" | "invalid">("unknown");

  function refresh() {
    setState(getState());
  }

  useEffect(() => {
    (async () => {
      await seedDemoIfEmpty();
      refresh();
      // Allow ?product= deep-link from QR codes
      const params = new URLSearchParams(window.location.search);
      const p = params.get("product");
      if (p) {
        setProductId(p);
        setSearch(p);
        setTab("trace");
      }
    })();
  }, []);

  const allIds = useMemo(() => getAllProductIds(), [state]);
  const events = useMemo(
    () => productId ? state.events.filter((e) => e.productId === productId) : [],
    [state, productId]
  );
  const product = productId ? state.products[productId] : undefined;

  async function handleVerify() {
    const r = await verifyChain();
    setChainStatus(r.valid ? "valid" : "invalid");
    if (r.valid) toast.success("Chain integrity verified");
    else toast.error("Chain broken", { description: `at event ${r.brokenAt?.slice(0, 8)}…` });
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const id = search.trim();
    if (!id) return;
    if (!allIds.includes(id)) {
      toast.error("No product with that ID");
      return;
    }
    setProductId(id);
  }

  function handleReset() {
    if (!confirm("Clear all chain data and reseed demo?")) return;
    clearAll();
    seedDemoIfEmpty().then(refresh);
  }

  return (
    <div className="min-h-screen">
      <Header active={tab} onChange={setTab} />

      <main className="container py-8 space-y-8">
        {tab === "dashboard" && (
          <>
            <section>
              <div className="flex items-end justify-between flex-wrap gap-3 mb-4">
                <div>
                  <h2 className="text-3xl font-serif font-bold">Dashboard</h2>
                  <p className="text-sm text-muted-foreground">
                    A blockchain-inspired immutable log of every herb's journey.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleVerify}>
                    {chainStatus === "valid" ? <ShieldCheck className="h-4 w-4 mr-1.5 text-success" /> :
                      chainStatus === "invalid" ? <AlertTriangle className="h-4 w-4 mr-1.5 text-destructive" /> :
                      <ShieldCheck className="h-4 w-4 mr-1.5" />}
                    Verify chain
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    <RefreshCw className="h-4 w-4 mr-1.5" /> Reset demo
                  </Button>
                </div>
              </div>
              <StatsCards state={state} />
            </section>

            <section className="grid lg:grid-cols-2 gap-6">
              <AddEventForm defaultProductId={productId || allIds[0]} onAdded={refresh} />
              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle className="font-serif">Tracked Products</CardTitle>
                </CardHeader>
                <CardContent>
                  {allIds.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No products yet.</p>
                  ) : (
                    <ul className="divide-y divide-border">
                      {allIds.map((id) => {
                        const meta = state.products[id];
                        const count = state.events.filter((e) => e.productId === id).length;
                        return (
                          <li key={id} className="flex items-center justify-between py-3">
                            <div className="min-w-0">
                              <div className="font-medium truncate">{meta?.productName || id}</div>
                              <div className="text-xs font-mono text-muted-foreground truncate">{id}</div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {meta?.recalled && <Badge variant="destructive">Recalled</Badge>}
                              <Badge variant="secondary">{count} events</Badge>
                              <Button size="sm" variant="ghost" onClick={() => { setProductId(id); setSearch(id); setTab("trace"); }}>
                                View
                              </Button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </section>
          </>
        )}

        {tab === "trace" && (
          <section className="space-y-6">
            <div>
              <h2 className="text-3xl font-serif font-bold">Product Traceability</h2>
              <p className="text-sm text-muted-foreground">Search a product ID to view its full immutable history.</p>
            </div>

            <Card className="shadow-soft">
              <CardContent className="pt-6">
                <form onSubmit={handleSearch} className="flex gap-2 flex-wrap">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Enter product ID (e.g. ASH-2025-001)"
                      className="pl-9"
                      list="product-ids"
                    />
                    <datalist id="product-ids">
                      {allIds.map((id) => <option key={id} value={id} />)}
                    </datalist>
                  </div>
                  <Button type="submit">Search</Button>
                </form>
              </CardContent>
            </Card>

            {productId && product?.recalled && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 flex gap-3 items-start">
                <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-destructive">Recall warning</div>
                  <p className="text-sm">{product.recallReason || "This product has been recalled."}</p>
                </div>
              </div>
            )}

            {productId && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <Card className="shadow-soft">
                    <CardHeader>
                      <CardTitle className="font-serif flex items-center gap-2">
                        {product?.productName || productId}
                        <Badge variant="outline" className="font-mono text-xs">{productId}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <EventTimeline events={events} />
                    </CardContent>
                  </Card>
                  {events.length > 0 && <MapView events={events} height="380px" />}
                </div>
                <div className="space-y-6">
                  <ProductQR productId={productId} />
                  <RecallPanel product={product} productId={productId} onChange={refresh} />
                </div>
              </div>
            )}
          </section>
        )}

        {tab === "map" && (
          <section className="space-y-6">
            <div>
              <h2 className="text-3xl font-serif font-bold">Map View</h2>
              <p className="text-sm text-muted-foreground">All events plotted across India. Green markers indicate harvest origins.</p>
            </div>
            <MapView events={state.events} height="640px" />
          </section>
        )}
      </main>

      <footer className="container py-8 text-center text-xs text-muted-foreground">
        Arogya-Trace · Simulated chain · Demonstration only — not a real blockchain.
      </footer>
    </div>
  );
};

export default Index;
