import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Copy } from "lucide-react";
import { toast } from "sonner";

interface Props {
  productId: string;
}

export default function ProductQR({ productId }: Props) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const url = `${window.location.origin}/?product=${encodeURIComponent(productId)}`;

  useEffect(() => {
    QRCode.toDataURL(url, { width: 256, margin: 1, color: { dark: "#1a3a2a", light: "#ffffff" } })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [url]);

  function copy() {
    navigator.clipboard.writeText(url);
    toast.success("Link copied");
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" /> Public QR Code
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3">
        {dataUrl && (
          <img src={dataUrl} alt={`QR code for product ${productId}`} className="rounded-lg border border-border" />
        )}
        <div className="text-xs text-muted-foreground text-center break-all px-2">{url}</div>
        <Button variant="outline" size="sm" onClick={copy}>
          <Copy className="h-3.5 w-3.5 mr-1.5" /> Copy link
        </Button>
      </CardContent>
    </Card>
  );
}
