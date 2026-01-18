"use client";

import { useEffect, useRef } from "react";

type GoogleMapProps = {
    lat: number;
    lng: number;
};

const GoogleMap = ({ lat, lng }: GoogleMapProps) => {
    const mapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        // Google Maps APIのスクリプトが読み込まれているか確認
        if (!window.google || !window.google.maps) return;

        const initMap = async () => {
            const { Map } = await google.maps.importLibrary("maps") as google.maps.MapsLibrary;
            const { AdvancedMarkerElement } = await google.maps.importLibrary("marker") as google.maps.MarkerLibrary;

            // マップを初期化
            const map = new Map(mapRef.current as HTMLDivElement, {
                center: { lat, lng },
                zoom: 15,
                mapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_ID,
            });

            // マーカーを追加
            new AdvancedMarkerElement({
                position: { lat, lng },
                map: map,
            });
        };

        initMap();
    }, [lat, lng]);

    return <div ref={mapRef} style={{ width: "100%", height: "400px" }} />;
};

export default GoogleMap;
