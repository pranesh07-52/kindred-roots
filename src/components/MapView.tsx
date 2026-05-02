import { MapContainer, Marker, Popup, TileLayer, Polyline } from "react-leaflet";
import L from "leaflet";
import { useMemo } from "react";
import type { ChainEvent } from "@/lib/types";

// Fix Leaflet default marker icons in bundlers
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Saffron/highlight icon for collection events
const collectionIcon = L.divIcon({
  className: "",
  html: `<div style="background:hsl(146 55% 35%);border:3px solid white;width:22px;height:22px;border-radius:9999px;box-shadow:0 0 0 2px hsl(146 55% 35% / 0.4);"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

interface Props {
  events: ChainEvent[];
  height?: string;
}

export default function MapView({ events, height = "500px" }: Props) {
  const points = useMemo(
    () => events.map((e) => [e.latitude, e.longitude] as [number, number]),
    [events]
  );

  const center: [number, number] = points[0] || [22.9734, 78.6569]; // India centroid

  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border border-border shadow-soft">
      <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%" }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.length > 1 && (
          <Polyline positions={points} pathOptions={{ color: "hsl(146, 55%, 35%)", weight: 3, dashArray: "6 8" }} />
        )}
        {events.map((e) => (
          <Marker
            key={e.id}
            position={[e.latitude, e.longitude]}
            icon={e.type === "CollectionEvent" ? collectionIcon : DefaultIcon}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{e.type}</div>
                <div className="text-xs text-muted-foreground">{e.productName || e.productId}</div>
                <div className="text-xs mt-1">{new Date(e.timestamp).toLocaleString()}</div>
                <div className="text-xs font-mono mt-1 break-all">{e.actor}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
