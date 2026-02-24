import React from 'react';
import MapView, { Marker, Region } from 'react-native-maps';
import { StyleSheet, View, Text } from 'react-native';

interface CommonMapProps {
    region: Region;
    onRegionChangeComplete?: (region: Region) => void;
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
    region,
    onRegionChangeComplete,
    markerCoordinate,
    onMarkerDragEnd,
    draggable = false,
    scrollEnabled = true,
    zoomEnabled = true,
    style,
    title,
    description,
}) => {
    return (
        <MapView
            style={[styles.map, style]}
            region={region}
            onRegionChangeComplete={onRegionChangeComplete}
            scrollEnabled={scrollEnabled}
            zoomEnabled={zoomEnabled}
            pitchEnabled={scrollEnabled}
            rotateEnabled={scrollEnabled}
        >
            <Marker
                draggable={draggable}
                coordinate={markerCoordinate}
                onDragEnd={onMarkerDragEnd}
                title={title}
                description={description}
            />
        </MapView>
    );
};

const styles = StyleSheet.create({
    map: {
        width: '100%',
        height: '100%',
    },
});

export default CommonMap;
