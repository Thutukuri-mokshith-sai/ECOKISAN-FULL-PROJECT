import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import Markdown from 'react-native-markdown-display';

// Fix for default Leaflet marker icons not showing in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Define the color palette as requested
const colors = {
  primaryGreen: '#498c39',
  darkGreen: '#2e6b21',
  vibrantGreen: '#4CAF50',
  offWhite: '#f0f0f0',
  white: '#fff',
  darkText: '#333',
};

// Define markdown styles to match app's theme
const markdownStyles = {
  heading1: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.darkGreen,
    marginTop: 15,
    marginBottom: 5,
  },
  heading2: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primaryGreen,
    marginTop: 10,
    marginBottom: 5,
  },
  heading3: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.darkText,
    marginTop: 8,
    marginBottom: 5,
  },
  table: {
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 10,
  },
  tableHeader: {
    backgroundColor: colors.offWhite,
    padding: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  tableHeaderCell: {
    fontWeight: 'bold',
    color: colors.darkText,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  tableCell: {
    padding: 5,
    flex: 1,
    textAlign: 'center',
    color: colors.darkText,
  },
  body: {
    fontSize: 16,
    color: colors.darkText,
    lineHeight: 24,
  },
  list_item: {
    color: colors.darkText,
  },
};

const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
  });
  return null;
};

const CropRecommendationWeb = ({ navigation }) => {
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [center, setCenter] = useState({
    latitude: 20.5937,
    longitude: 78.9629,
  });
  const [marker, setMarker] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisReport, setAnalysisReport] = useState('');

  const handleMapPress = (latlng) => {
    const newLat = latlng.lat;
    const newLon = latlng.lng;
    setLat(newLat.toFixed(6));
    setLon(newLon.toFixed(6));
    setMarker({
      latitude: newLat,
      longitude: newLon,
    });
  };

  const handleLocateMe = () => {
    setIsLoading(true);
    if (!navigator.geolocation) {
      Alert.alert('Geolocation is not supported by your browser.');
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLat = position.coords.latitude;
        const newLon = position.coords.longitude;
        setLat(newLat.toFixed(6));
        setLon(newLon.toFixed(6));
        setMarker({ latitude: newLat, longitude: newLon });
        setCenter({ latitude: newLat, longitude: newLon });
        setIsLoading(false);
      },
      () => {
        Alert.alert('Error', 'Could not get your current location.');
        setIsLoading(false);
      }
    );
  };

  const analyzeSoil = async () => {
    if (!lat || !lon) {
      Alert.alert('Please select a location on the map first.');
      return;
    }
    setIsLoading(true);
    setAnalysisReport('');

    try {
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      if (!weatherRes.ok) throw new Error('Failed to fetch weather data.');
      const weatherData = await weatherRes.json();
      const soilRes = await axios.get(`https://rest-sisindia.isric.org/sisindia/v1.0/properties/query/gridded?lon=${lon}&lat=${lat}`);
      const soilData = soilRes.data.features[0].properties.soil_properties;
      console.log(soilData);

      const prompt = `
You are an expert agronomist and soil scientist. Analyze the following soil and climate data, and generate a detailed report in **Markdown format**.

### 1. Soil & Climate Snapshot
Provide a **Markdown table** with columns: **Parameter | Value | Interpretation**.  
Include: pH, Electrical Conductivity (EC), Nitrogen (N), Phosphorus (P), Potassium (K), Micronutrients (Fe, Mn, Zn, Cu, B, S), Organic Carbon, and a brief Climate summary (latitude, longitude, average temperature if given).  
Give a **practical interpretation** of each parameter for crop growth.

### 2. Crop Recommendations by Category
Provide a **Markdown table** with columns: **Category | Best-suited Crops | Why They Fit**.  
Categories: Food Grains, Pulses, Oilseeds, Vegetables, Fruits.  
Recommend crops suitable for the soil and climate, explaining why each crop fits.

### 3. Practical Tips for Each Category
Provide a **Markdown table** with columns: **Category | Key Management Points**.  
Include actionable agronomic advice specific to the soil and climate conditions for each crop category.

### 4. Summary
Write a concise **bullet-point summary** highlighting:
- Overall soil fertility and suitability  
- Crops with highest yield potential  
- Opportunities for sustainable cropping or rotation  
- Special considerations based on climate or soil limitations  

End with **actionable insights** in professional agronomic language.

---

### Soil & Climate Data:
- pH: ${soilData.pH}  
- Electrical Conductivity (EC): ${soilData.EC} dS/m  
- N: ${soilData.N} mg/kg  
- P: ${soilData.P} mg/kg  
- K: ${soilData.K} mg/kg  
- Micronutrients: Fe: ${soilData.Fe}, Mn: ${soilData.Mn}, Zn: ${soilData.Zn}, Cu: ${soilData.Cu}, B: ${soilData.B}, S: ${soilData.S}  
- Organic Carbon (%): ${soilData.OC}  
- Latitude: ${lat}  
- Longitude: ${lon}  
- Average Temperature (°C): ${weatherData.current_weather.temperature}  

Now generate the **Markdown report**. no need of summary just give response in specified format
`;

      const aiRes = await axios.post("https://ecokisan-disease.onrender.com/chat", {
        prompt: prompt,
        model: "openai/gpt-oss-20b"
      });

      setAnalysisReport(aiRes.data.response);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not analyze soil data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primaryGreen, colors.darkGreen]}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🌱 Soil Analyzer</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Search location..."
            style={styles.searchInput}
            placeholderTextColor="#999"
          />
          <TouchableOpacity style={styles.searchButton}>
            <Text style={styles.buttonText}>Search</Text>
          </TouchableOpacity>
        </View>

        <MapContainer
          center={[center.latitude, center.longitude]}
          zoom={5}
          scrollWheelZoom={true}
          style={styles.map}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onMapClick={handleMapPress} />
          {marker && <Marker position={[marker.latitude, marker.longitude]} />}
        </MapContainer>

        <View style={styles.controlsContainer}>
          <View style={styles.latLonContainer}>
            <Text style={styles.label}>Lat:</Text>
            <TextInput style={styles.valueInput} value={lat} editable={false} />
            <Text style={styles.label}>Lon:</Text>
            <TextInput style={styles.valueInput} value={lon} editable={false} />
          </View>

          <TouchableOpacity onPress={handleLocateMe} style={[styles.button, styles.locateButton]}>
            <Text style={styles.buttonText}>My Location</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMarker(null)} style={[styles.button, styles.clearButton]}>
            <Text style={styles.buttonText}>Clear Marker</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={analyzeSoil} style={[styles.button, styles.analyzeButton]} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Analyze Soil</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.reportContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primaryGreen} />
          ) : analysisReport ? (
            <Markdown style={markdownStyles}>
              {analysisReport}
            </Markdown>
          ) : (
            <Text style={styles.placeholderText}>Select a location and analyze soil to get a detailed report.</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.offWhite,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 10,
  },
  backButtonText: {
    color: colors.white,
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.white,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  searchButton: {
    marginLeft: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: colors.primaryGreen,
    borderRadius: 8,
  },
  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  map: {
    height: 300,
    width: '100%',
  },
  controlsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  latLonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    justifyContent: 'center',
  },
  label: {
    color: colors.darkText,
    marginRight: 5,
  },
  valueInput: {
    width: 80,
    backgroundColor: '#f5f5f5',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    padding: 5,
    marginRight: 10,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  locateButton: {
    backgroundColor: colors.vibrantGreen,
  },
  clearButton: {
    backgroundColor: 'red',
  },
  analyzeButton: {
    backgroundColor: colors.primaryGreen,
  },
  reportContainer: {
    padding: 15,
    backgroundColor: colors.white,
    borderRadius: 8,
    margin: 10,
  },
  placeholderText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 20,
  },
});

export default CropRecommendationWeb;