import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';

interface CommonMapProps {
    region: any;
    onRegionChangeComplete?: (region: any) => void;
    markerCoordinate: { latitude: number; longitude: number };
    onMarkerDragEnd?: (e: any) => void;
    draggable?: boolean;
    scrollEnabled?: boolean;
    zoomEnabled?: boolean;
    style?: any;
    title?: string;
    description?: string;
}

const CommonMap: React.FC<CommonMapProps> = ({
    markerCoordinate,
    style,
    region,
}) => {
    // We can use the simple Google Maps Embed API for visual only on web
    // This requires the same API key
    const GOOGLE_API_KEY = "AIzaSyDYRAg1SR1Z_Z4oDfPhrNUSOfdnlm-D63U";
    const mapUrl = `https://www.google.com/maps/embed/v1/view?key=${GOOGLE_API_KEY}&center=${region?.latitude || markerCoordinate.latitude},${region?.longitude || markerCoordinate.longitude}&zoom=16`;

    return (
        <View style={[styles.container, style]}>
            <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                style={{ border: 0 }}
                src={mapUrl}
                allowFullScreen
            />
            <View style={styles.webInfoOverlay}>
                <Text style={styles.coordinates}>
                    {markerCoordinate.latitude.toFixed(6)}, {markerCoordinate.longitude.toFixed(6)}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f1f5f9',
        borderRadius: 16,
        overflow: 'hidden',
    },
    webInfoOverlay: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        backgroundColor: 'rgba(255,255,255,0.8)',
        padding: 5,
        borderRadius: 5,
        pointerEvents: 'none',
    },
    coordinates: {
        fontSize: 10,
        color: '#64748b',
    },
});

export default CommonMap;
