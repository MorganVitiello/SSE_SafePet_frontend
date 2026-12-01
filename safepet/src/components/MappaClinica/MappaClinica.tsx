import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./MappaClinica.scss";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

type MappaClinicaProps = {
    latitudine: number;
    longitudine: number;
    nomeClinica: string;
    indirizzoClinica: string;
};

function MappaClinica({ latitudine, longitudine, nomeClinica, indirizzoClinica }: MappaClinicaProps) {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const container = mapContainerRef.current;
        if (!container) return;

        const map = L.map(container).setView([latitudine, longitudine], 15);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
        }).addTo(map);

        const popupContent = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = nomeClinica;
        popupContent.appendChild(strong);
        popupContent.appendChild(document.createElement("br"));
        popupContent.appendChild(document.createTextNode(indirizzoClinica));

        L.marker([latitudine, longitudine]).addTo(map).bindPopup(popupContent);

        return () => {
            map.remove();
        };
    }, [latitudine, longitudine, nomeClinica, indirizzoClinica]);

    return (
        <div className="mappa-clinica">
            <div className="mappa-header">
                <h3>{nomeClinica}</h3>
                <p className="mappa-indirizzo">{indirizzoClinica}</p>
            </div>

            <div className="mappa-container">
                <div ref={mapContainerRef} className="mappa-leaflet" />
            </div>
        </div>
    );
}

export default MappaClinica;