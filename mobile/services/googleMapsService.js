const GOOGLE_API_KEY = "AIzaSyDYRAg1SR1Z_Z4oDfPhrNUSOfdnlm-D63U";

export const googleMapsService = {
    async reverseGeocode(latitude, longitude) {
        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
            );
            const data = await response.json();

            if (data.status === 'OK' && data.results.length > 0) {
                const result = data.results[0];

                let ward = '';
                let district = '';
                let city = '';
                let street = '';

                result.address_components.forEach(comp => {
                    const types = comp.types;
                    if (types.includes('route') || types.includes('street_address')) {
                        street = comp.long_name;
                    }
                    if (types.includes('sublocality_level_1') || types.includes('sublocality') || types.includes('neighborhood')) {
                        ward = comp.long_name;
                    }
                    if (types.includes('administrative_area_level_2') || types.includes('district')) {
                        district = comp.long_name;
                    }
                    if (types.includes('locality') || types.includes('administrative_area_level_1')) {
                        city = comp.long_name;
                    }
                });

                // For Vietnam: Street, Ward, District, City
                const streetPart = street || ward;
                const parts = [streetPart, district, city].filter(p => !!p);

                if (parts.length === 0 && result.formatted_address) {
                    return result.formatted_address.replace(', Vietnam', '').trim();
                }

                return parts.length > 0 ? parts.join(', ') : 'Vietnam';
            }
            return 'Vietnam';
        } catch (error) {
            console.error('Reverse Geocode Error:', error);
            return 'Vietnam';
        }
    },

    async geocode(address) {
        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_API_KEY}`
            );
            const data = await response.json();

            if (data.status === 'OK' && data.results.length > 0) {
                const location = data.results[0].geometry.location;
                return {
                    latitude: location.lat,
                    longitude: location.lng
                };
            }
            return null;
        } catch (error) {
            console.error('Geocode Error:', error);
            return null;
        }
    }
};
