import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TextInput, TouchableOpacity,
    ScrollView, Image, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, MapPin, Send, X, Tag, CheckCircle2, ChevronRight } from 'lucide-react-native';
import CommonMap from '../../components/CommonMap';
import { googleMapsService } from '../../services/googleMapsService';
import { useReports } from '../../context/ReportContext';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ["Infrastructure", "Lighting", "Environment", "Traffic", "Public Safety", "Other"];

export default function SubmitReportScreen() {
    const router = useRouter();
    const { submitReport, loading } = useReports();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
    const [semanticLocation, setSemanticLocation] = useState('');
    const [userCategory, setUserCategory] = useState('Other');
    const [locLoading, setLocLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [region, setRegion] = useState<any>(null);

    useEffect(() => {
        (async () => {
            const { status: imgStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
            if (imgStatus !== 'granted' || locStatus !== 'granted') {
                Alert.alert('Permission Denied', 'We need camera and location permissions to submit reports.');
            }
        })();
    }, []);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const getCurrentLocation = async () => {
        setLocLoading(true);
        try {
            let currentLoc = await Location.getCurrentPositionAsync({});
            const coords = currentLoc.coords;
            setLocation(coords);
            setRegion({
                latitude: coords.latitude,
                longitude: coords.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            });

            // Reverse geocoding for semantic location using Google API
            const address = await googleMapsService.reverseGeocode(coords.latitude, coords.longitude);
            setSemanticLocation(address);
        } catch (error) {
            Alert.alert('Error', 'Could not get current location.');
        } finally {
            setLocLoading(false);
        }
    };

    const handleAddressSearch = async () => {
        if (!semanticLocation.trim()) return;
        setLocLoading(true);
        try {
            const coords = await googleMapsService.geocode(semanticLocation);
            if (coords) {
                setLocation({
                    ...coords,
                    altitude: null,
                    accuracy: null,
                    altitudeAccuracy: null,
                    heading: null,
                    speed: null
                });
                setRegion({
                    ...coords,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                });
            } else {
                Alert.alert('Not Found', 'Could not find that location on the map.');
            }
        } catch (error) {
            Alert.alert('Error', 'Search failed. Please try again.');
        } finally {
            setLocLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!title || !description || !location) {
            Alert.alert('Missing Info', 'Please provide title, description and location.');
            return;
        }

        try {
            const reportData = {
                title,
                description,
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                },
                semanticLocation,
                userCategory,
                imageUrl: image || null,
            };

            await submitReport(reportData);
            setIsSubmitted(true);
        } catch (error) {
            Alert.alert('Error', 'Submission failed. Please try again.');
        }
    };

    if (isSubmitted) {
        return (
            <SafeAreaView style={styles.successContainer}>
                <View style={styles.successContent}>
                    <View style={styles.successIconWrapper}>
                        <CheckCircle2 color="#10b981" size={100} />
                    </View>
                    <Text style={styles.successTitle}>Report Submitted!</Text>
                    <Text style={styles.successSubtitle}>
                        Your report has been successfully uploaded and secured in the smart city database.
                    </Text>

                    <View style={styles.dbBadge}>
                        <Tag color="#10b981" size={14} />
                        <Text style={styles.dbBadgeText}>Database Synchronized</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, { marginTop: 40 }]}
                        onPress={() => router.replace('/(citizen)/my-reports')}
                    >
                        <Text style={styles.primaryButtonText}>View My Reports</Text>
                        <ChevronRight color="#fff" size={20} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => router.replace('/(citizen)/home')}
                    >
                        <Text style={styles.secondaryButtonText}>Return to Dashboard</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.label}>Title</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., Broken streetlight"
                    value={title}
                    onChangeText={setTitle}
                />

                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Describe the issue in detail..."
                    multiline
                    numberOfLines={4}
                    value={description}
                    onChangeText={setDescription}
                />

                <Text style={styles.label}>Location</Text>
                <View style={styles.locationContainer}>
                    <TouchableOpacity
                        style={styles.locationButton}
                        onPress={getCurrentLocation}
                        disabled={locLoading}
                    >
                        {locLoading ? <ActivityIndicator color="#fff" /> : <MapPin color="#fff" size={20} />}
                        <Text style={styles.buttonText}>Get GPS Location</Text>
                    </TouchableOpacity>
                </View>

                {location && region && (
                    <View style={styles.mapWrapperOuter}>
                        <Text style={styles.helperText}>Drag the pin to the exact location</Text>
                        <CommonMap
                            style={styles.map}
                            region={region}
                            onRegionChangeComplete={async (newRegion) => {
                                setRegion(newRegion);
                                const coords = {
                                    latitude: newRegion.latitude,
                                    longitude: newRegion.longitude,
                                    altitude: null,
                                    accuracy: null,
                                    altitudeAccuracy: null,
                                    heading: null,
                                    speed: null
                                };
                                setLocation(coords);

                                // Automatically update address based on map center
                                const address = await googleMapsService.reverseGeocode(newRegion.latitude, newRegion.longitude);
                                setSemanticLocation(address);
                            }}
                            draggable
                            markerCoordinate={{
                                latitude: location.latitude,
                                longitude: location.longitude,
                            }}
                            onMarkerDragEnd={async (e) => {
                                const newCoords = e.nativeEvent.coordinate;
                                setLocation(prev => prev ? { ...prev, ...newCoords } : {
                                    latitude: newCoords.latitude,
                                    longitude: newCoords.longitude,
                                    altitude: null,
                                    accuracy: null,
                                    altitudeAccuracy: null,
                                    heading: null,
                                    speed: null
                                });

                                // Update semantic location on drag
                                const address = await googleMapsService.reverseGeocode(newCoords.latitude, newCoords.longitude);
                                setSemanticLocation(address);
                            }}
                            title="Selected Location"
                            description="Drag map or pin to refine"
                        />
                        <View style={styles.centerMarkerPointer}>
                            <View style={styles.pointerDot} />
                        </View>
                        <View style={styles.locDisplay}>
                            <Text style={styles.locText}>Lat: {location.latitude.toFixed(6)}, Lon: {location.longitude.toFixed(6)}</Text>
                        </View>
                    </View>
                )}

                <View style={styles.searchContainer}>
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Type address (Street, District, Vietnam)"
                        value={semanticLocation}
                        onChangeText={setSemanticLocation}
                    />
                    <TouchableOpacity
                        style={styles.searchButton}
                        onPress={handleAddressSearch}
                        disabled={locLoading}
                    >
                        {locLoading ? <ActivityIndicator color="#fff" size="small" /> : (
                            <View style={styles.searchButtonContent}>
                                <MapPin color="#fff" size={16} />
                                <Text style={styles.searchButtonText}>Find</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Select Category</Text>
                <View style={styles.categoryContainer}>
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.categoryChip,
                                userCategory === cat && styles.selectedChip
                            ]}
                            onPress={() => setUserCategory(cat)}
                        >
                            <Text style={[
                                styles.categoryChipText,
                                userCategory === cat && styles.selectedChipText
                            ]}>{cat}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.label}>Evidence Image</Text>
                <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                    {image ? (
                        <View style={styles.imageWrapper}>
                            <Image source={{ uri: image }} style={styles.previewImage} />
                            <TouchableOpacity style={styles.removeImage} onPress={() => setImage(null)}>
                                <X color="#fff" size={16} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.placeholderImage}>
                            <Camera color="#94a3b8" size={32} />
                            <Text style={styles.placeholderText}>Tap to upload photo</Text>
                        </View>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : (
                        <>
                            <Send color="#fff" size={20} />
                            <Text style={styles.submitText}>Submit Report</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContent: {
        padding: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
        marginTop: 15,
    },
    input: {
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#0f172a',
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    searchButton: {
        backgroundColor: '#3b82f6',
        paddingVertical: 15,
        paddingHorizontal: 15,
        borderRadius: 12,
        marginLeft: 10,
        minWidth: 80,
    },
    searchButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        marginLeft: 5,
        fontSize: 14,
    },
    mapWrapperOuter: {
        marginBottom: 15,
    },
    helperText: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 8,
        fontStyle: 'italic',
    },
    map: {
        width: '100%',
        height: 200,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    centerMarkerPointer: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -10, // Adjust based on icon size
        marginLeft: -10,
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
    },
    pointerDot: {
        width: 6,
        height: 6,
        backgroundColor: '#3b82f6',
        borderRadius: 3,
        borderWidth: 1,
        borderColor: '#fff',
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    locationButton: {
        backgroundColor: '#0f172a',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        marginRight: 10,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        marginLeft: 8,
    },
    locDisplay: {
        flex: 1,
        backgroundColor: '#f1f5f9',
        padding: 10,
        borderRadius: 10,
    },
    locText: {
        fontSize: 12,
        color: '#64748b',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 5,
        marginBottom: 10,
    },
    categoryChip: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    selectedChip: {
        backgroundColor: '#3b82f6',
        borderColor: '#3b82f6',
    },
    categoryChipText: {
        fontSize: 13,
        color: '#64748b',
        fontWeight: '500',
    },
    selectedChipText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    imagePicker: {
        height: 200,
        backgroundColor: '#f8fafc',
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#e2e8f0',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    placeholderImage: {
        alignItems: 'center',
    },
    placeholderText: {
        marginTop: 10,
        color: '#94a3b8',
        fontSize: 14,
    },
    imageWrapper: {
        width: '100%',
        height: '100%',
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    removeImage: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 5,
        borderRadius: 10,
    },
    submitButton: {
        backgroundColor: '#3b82f6',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 16,
        marginTop: 30,
        marginBottom: 30,
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    submitText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    disabledButton: {
        backgroundColor: '#94a3b8',
    },
    successContainer: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    successContent: {
        padding: 40,
        alignItems: 'center',
        width: '100%',
    },
    successIconWrapper: {
        marginBottom: 30,
        backgroundColor: '#f0fdf4',
        padding: 20,
        borderRadius: 100,
    },
    successTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 10,
        textAlign: 'center',
    },
    successSubtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 20,
    },
    dbBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0fdf4',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#bcf0da',
    },
    dbBadgeText: {
        color: '#10b981',
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: 6,
    },
    primaryButton: {
        backgroundColor: '#3b82f6',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 16,
        width: '100%',
        marginBottom: 15,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginRight: 10,
    },
    secondaryButton: {
        padding: 15,
    },
    secondaryButtonText: {
        color: '#64748b',
        fontSize: 16,
        fontWeight: '600',
    }
});
