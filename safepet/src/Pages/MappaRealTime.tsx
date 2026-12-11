import React, { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../css/MappaRealTime.scss";
import { Link } from "react-router-dom";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "/imgs/marker-icon.png",
    iconUrl: "/imgs/marker-icon.png",
    shadowUrl: "/imgs/marker-shadow.png",
});

const DARK_GREEN_MARKER = new L.Icon({
    iconUrl: "/imgs/marker-icon-green.png",
    shadowUrl: "/imgs/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const DAYS_OF_WEEK = ["Domenica", "Lunedi", "Martedi", "Mercoledi", "Giovedi", "Venerdi", "Sabato"];
const DEFAULT_ZOOM = 14;

interface OrariDiAperturaDTO {
    giorno: string;
    orarioApertura: string;
    orarioChiusura: string;
    aperto24h: boolean;
}

interface ClinicaMappaDTO {
    clinicaId: number;
    nomeClinica: string;
    indirizzo: string;
    numeroTelefono: string;
    vetId: number;
    nomeVeterinario: string;
    cognomeVeterinario: string;
    numRecensioni: number;
    mediaRecensioni: number;
    latitudine: number;
    longitudine: number;
    orariDiApertura: OrariDiAperturaDTO[];
}

const StarRating = ({ rating, count }: { rating: number; count: number }) => {
    const maxStars = 5;
    return (
        <div className="star-rating" title={`Voto: ${rating}`}>
            {Array.from({ length: maxStars }, (_, i) => (
                <span
                    key={i}
                    className={i < Math.round(rating) ? "star filled" : "star"}
                >
                    ?
                </span>
            ))}
            <span className="rating-value">({count})</span>
        </div>
    );
};

const MappaRealTime = () => {
    const [cliniche, setCliniche] = useState<ClinicaMappaDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedClinicId, setSelectedClinicId] = useState<number | null>(null);
    const [expandedHoursId, setExpandedHoursId] = useState<number | null>(null);
    const [mapCenter, setMapCenter] = useState<[number, number] | undefined>();

    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const clinicsLayerRef = useRef<L.LayerGroup | null>(null);

    const toggleHours = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setExpandedHoursId((prev) => (prev === id ? null : id));
    };

    const getTodayHours = (orari: OrariDiAperturaDTO[]): string => {
        if (!orari || orari.length === 0) return "Orari non disponibili";

        const currentDay = DAYS_OF_WEEK[new Date().getDay()];
        const todaySchedule = orari.find((o) => o.giorno.toLowerCase() === currentDay.toLowerCase());

        if (!todaySchedule) return "Orari non disponibili";
        if (todaySchedule.aperto24h) return "Aperto 24h";
        return `${todaySchedule.giorno} ${todaySchedule.orarioApertura} - ${todaySchedule.orarioChiusura}`;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        let isActive = true;
        const controller = new AbortController();

        const fetchCliniche = async (lat: number, lon: number) => {
            try {
                const response = await fetch(`/reportCliniche/mostraMappa/${lat}/${lon}`, {
                    method: "GET",
                    signal: controller.signal,
                });

                if (!isActive) return;
                if (response.ok) {
                    const data = await response.json();
                    setCliniche(data);
                } else {
                    setError("Errore durante il recupero delle cliniche.");
                }
            } catch (err: unknown) {
                if (!isActive || (err instanceof Error && err.name === "AbortError")) return;
                setError("Errore di connessione al server.");
            } finally {
                if (isActive) setLoading(false);
            }
        };

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    if (!isActive || !position?.coords) return;
                    const { latitude, longitude } = position.coords;
                    setMapCenter([latitude, longitude]);
                    fetchCliniche(latitude, longitude);
                },
                (geoErr) => {
                    if (!isActive) return;
                    let message: string;
                    switch (geoErr.code) {
                        case geoErr.PERMISSION_DENIED:
                            message = "Accesso alla posizione negato dall'utente.";
                            break;
                        case geoErr.POSITION_UNAVAILABLE:
                            message = "Posizione non disponibile (nessun provider disponibile o segnale).";
                            break;
                        case geoErr.TIMEOUT:
                            message = "Timeout nella richiesta di geolocalizzazione.";
                            break;
                        default:
                            message = "Errore sconosciuto nella geolocalizzazione.";
                    }
                    setLoading(false);
                    setError(message);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                }
            );
        } else {
            setLoading(false);
            setError("Geolocation API non supportata da questo browser.");
        }

        return () => {
            isActive = false;
            controller.abort();
        };
    }, []);

    const handleMarkerClick = useCallback((clinicaId: number) => {
        setSelectedClinicId(clinicaId);
        const element = document.getElementById(`clinic-card-${clinicaId}`);
        if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, []);

    // 1. Inizializza la mappa quando loading termina e il container è montato nel DOM
    useEffect(() => {
        if (loading || error || !mapCenter || !mapContainerRef.current || mapRef.current) {
            return;
        }

        const map = L.map(mapContainerRef.current, {
            scrollWheelZoom: true,
        }).setView(mapCenter, DEFAULT_ZOOM);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
        }).addTo(map);

        const userPopup = document.createElement("div");
        userPopup.className = "marker-popup";
        userPopup.textContent = "Ti trovi qui";

        L.marker([mapCenter[0], mapCenter[1]], { icon: DARK_GREEN_MARKER })
            .addTo(map)
            .bindPopup(userPopup);

        const clinicsLayer = L.layerGroup().addTo(map);

        mapRef.current = map;
        clinicsLayerRef.current = clinicsLayer;

        return () => {
            map.remove();
            mapRef.current = null;
            clinicsLayerRef.current = null;
        };
    }, [loading, error, mapCenter]);

    // 2. Aggiorna i marker delle cliniche quando arrivano i dati dall'API
    useEffect(() => {
        const clinicsLayer = clinicsLayerRef.current;
        if (!clinicsLayer) return;

        clinicsLayer.clearLayers();

        cliniche.forEach((clinica) => {
            const popupDiv = document.createElement("div");
            popupDiv.className = "marker-popup";

            const titleStrong = document.createElement("strong");
            titleStrong.textContent = clinica.nomeClinica;
            popupDiv.appendChild(titleStrong);
            popupDiv.appendChild(document.createElement("br"));
            popupDiv.appendChild(document.createTextNode(clinica.indirizzo));
            popupDiv.appendChild(document.createElement("br"));

            const telStrong = document.createElement("strong");
            telStrong.textContent = "Tel: ";
            popupDiv.appendChild(telStrong);
            popupDiv.appendChild(document.createTextNode(clinica.numeroTelefono));

            const marker = L.marker([clinica.latitudine, clinica.longitudine]);
            marker.bindPopup(popupDiv);
            marker.on("click", () => handleMarkerClick(clinica.clinicaId));
            marker.addTo(clinicsLayer);
        });
    }, [cliniche, loading, error, mapCenter, handleMarkerClick]);

    return (
        <div className="page-container mappa-realtime-container">
            <div className="page">
                <h1 className="page-title">Trova un Veterinario</h1>
                <div className="main-content">
                    <div className="map-section">
                        {loading ? (
                            <div className="loading-state">Caricamento mappa...</div>
                        ) : error || !mapCenter ? (
                            <div className="error-state">{error || "Posizione non disponibile."}</div>
                        ) : (
                            <div ref={mapContainerRef} className="map-container" />
                        )}
                    </div>

                    <div className="sidebar-section">
                        <h2 className="sidebar-title">Risultati</h2>
                        <div className="clinics-list">
                            {loading ? (
                                <div className="loading-state">Caricamento...</div>
                            ) : error ? (
                                <div className="error-state">Errore</div>
                            ) : cliniche.length === 0 ? (
                                <p className="no-results">Nessuna clinica trovata</p>
                            ) : (
                                cliniche.map((clinica) => (
                                    <div
                                        key={clinica.clinicaId}
                                        id={`clinic-card-${clinica.clinicaId}`}
                                        className={`clinic-card ${selectedClinicId === clinica.clinicaId ? "selected" : ""}`}
                                    >
                                        <div className="clinic-card-header">
                                            <div className="vet-avatar">
                                                <img src="/imgs/vetPlaceholder-50.webp" alt="Veterinario" width={50} height={50} loading="lazy" decoding="async" />
                                            </div>
                                            <div className="clinic-info">
                                                <h3 className="clinic-name"> Clinica veterinaria {clinica.nomeClinica} </h3>
                                                <StarRating rating={clinica.mediaRecensioni} count={clinica.numRecensioni} />
                                            </div>
                                        </div>

                                        <div className="clinic-details">
                                            <p className="clinic-address">{clinica.indirizzo}</p>

                                            <div className="clinic-status-row">
                                                <span className="clinic-open-badge"> Aperto </span>
                                                <span className="today-hours">{getTodayHours(clinica.orariDiApertura)}</span>
                                            </div>

                                            <button
                                                className="view-hours-btn"
                                                onClick={(e) => toggleHours(e, clinica.clinicaId)}
                                            >
                                                {expandedHoursId === clinica.clinicaId ? "Nascondi orari" : "Vedi orari completi"}
                                            </button>

                                            {expandedHoursId === clinica.clinicaId && (
                                                <div className="hours-list">
                                                    {clinica.orariDiApertura.map((orario, idx) => (
                                                        <div key={idx} className="hour-row">
                                                            <span className="day">{orario.giorno}</span>
                                                            <span className="time">
                                                                {orario.aperto24h ? "24h" : `${orario.orarioApertura} - ${orario.orarioChiusura}`}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <p className="vet-name">Veterinario: {clinica.cognomeVeterinario} {clinica.nomeVeterinario}</p>
                                        <Link to={`/veterinario/${clinica.vetId}`} className="view-profile-btn">Vedi profilo</Link>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MappaRealTime;