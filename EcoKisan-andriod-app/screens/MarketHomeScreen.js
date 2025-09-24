import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';

const COLORS = {
  primaryGreen: '#80ac45',
  darkGreen: '#498c39',
  white: '#f0f0f0',
};

const textOffWhite = '#f0f0f0'; // Fixed undefined variable
const cropOptions = [
  {
    label: 'Tomato (Chittor, Madanapalli)',
    value: {
      'District Name': 'Chittor',
      'Market Name': 'Madanapalli',
      Commodity: 'Tomato',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Maize (Aligarh, Atrauli)',
    value: {
      'District Name': 'Aligarh',
      'Market Name': 'Atrauli',
      Commodity: 'Maize',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Paddy(Dhan)(Common) (Kurnool, Atmakur)',
    value: {
      'District Name': 'Kurnool',
      'Market Name': 'Atmakur',
      Commodity: 'Paddy(Dhan)(Common)',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Wheat (Betul, Betul)',
    value: {
      'District Name': 'Betul',
      'Market Name': 'Betul',
      Commodity: 'Wheat',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Sugarcane (Erode, Chithode)',
    value: {
      'District Name': 'Erode',
      'Market Name': 'Chithode',
      Commodity: 'Sugarcane',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Soyabean (Mysore, Mysore (Bandipalya))',
    value: {
      'District Name': 'Mysore',
      'Market Name': 'Mysore (Bandipalya)',
      Commodity: 'Soyabean',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Groundnut (Nellore, Venkatagiri)',
    value: {
      'District Name': 'Nellore',
      'Market Name': 'Venkatagiri',
      Commodity: 'Groundnut',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
  {
    label: 'Sunflower (Kurukshetra, Shahabad)',
    value: {
      'District Name': 'Kurukshetra',
      'Market Name': 'Shahabad',
      Commodity: 'Sunflower',
      Variety: 'Hybrid',
      Grade: 'FAQ',
      day: 24,
      month: 9,
      year: 2025,
    },
  },
];


export default function MarketHomeScreen({ navigation }) {
  const [priceTrends, setPriceTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState(cropOptions[0].value);

  const marketSections = [
    {
      title: 'Market Prices',
      items: [
        { name: 'Daily Market Prices', icon: 'currency-usd' },
        { name: 'Future Price Forecasting', icon: 'chart-line' },
      ],
    },
  ];

  const handleCardPress = (cardName) => {
    if (cardName === 'Daily Market Prices') navigation.navigate('CropPrices');
    else if (cardName === 'Future Price Forecasting') navigation.navigate('FuturePriceForecasting');
  };

  const handleNavPress = (navName) => {
    switch (navName) {
      case 'Home': navigation.navigate('Home'); break;
      case 'EcokisanAgent': navigation.navigate('EcokisanAgent'); break;
      case 'Market': navigation.navigate('Market'); break; // Fixed navigation
      case 'Profile': console.log('Navigate to Profile'); break;
    }
  };

  const formatDiff = (diff) => (diff >= 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2));

  const fetchPriceTrends = async (cropParams) => {
    try {
      setLoading(true);
      setError(null);

      // Use your machine IP if testing on a device
      const url = `https://ecokisan-ml.onrender.com/market/price_trend_analysis?district_name=${cropParams['District Name']}&market_name=${cropParams['Market Name']}&commodity=${cropParams.Commodity}&variety=${cropParams.Variety}&grade=${cropParams.Grade}`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();
      setPriceTrends(data);
      await AsyncStorage.setItem('priceTrends', JSON.stringify(data));
    } catch (err) {
      setError(err.message);
      const storedData = await AsyncStorage.getItem('priceTrends');
      if (storedData) setPriceTrends(JSON.parse(storedData));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      const storedData = await AsyncStorage.getItem('priceTrends');
      if (storedData) {
        setPriceTrends(JSON.parse(storedData));
        setLoading(false);
      } else {
        fetchPriceTrends(selectedCrop);
      }
    };
    loadData();
  }, [selectedCrop]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={[COLORS.primaryGreen, COLORS.darkGreen]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Market</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.mainContent}>
          {/* Market Sections */}
          {marketSections.map((section, i) => (
            <View key={i} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.gridContainer}>
                {section.items.map((item, j) => (
                  <TouchableOpacity key={j} style={styles.card} onPress={() => handleCardPress(item.name)}>
                    <MaterialCommunityIcons name={item.icon} size={36} color={COLORS.darkGreen} style={styles.cardIcon} />
                    <Text style={styles.cardName}>{item.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* Crop Picker */}
          <View style={styles.dropdownContainer}>
            <Text style={styles.sectionTitle}>Select Crop</Text>
            <Picker
              selectedValue={selectedCrop.Commodity}
              onValueChange={(itemValue) => {
                const newCrop = cropOptions.find((item) => item.value.Commodity === itemValue).value;
                setSelectedCrop(newCrop);
                fetchPriceTrends(newCrop);
              }}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              {cropOptions.map((item, index) => (
                <Picker.Item key={index} label={item.label} value={item.value.Commodity} />
              ))}
            </Picker>
          </View>

          {/* Refresh */}
          <TouchableOpacity style={styles.refreshButton} onPress={() => fetchPriceTrends(selectedCrop)}>
            <Text style={styles.refreshText}>Refresh 🔄</Text>
          </TouchableOpacity>

          {/* Price Analytics */}
          <View style={styles.analyticsSection}>
            <Text style={styles.sectionTitle}>Price Analytics & Future Forecasting</Text>
            <Text style={styles.subtitle}>Prices for each quintal</Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoText}>📍 Market: <Text style={styles.highlight}>{selectedCrop['Market Name']}, {selectedCrop['District Name']}</Text></Text>
              <Text style={styles.infoText}>🌾 Commodity: <Text style={styles.highlight}>{selectedCrop.Commodity} ({selectedCrop.Variety}, {selectedCrop.Grade})</Text></Text>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color={COLORS.white} />
            ) : error ? (
              <Text style={{ color: 'red' }}>Error: {error}</Text>
            ) : (
              priceTrends.map((row, index) => {
                const isFuture = ["tomorrow", "next_week", "next_month"].includes(row.label);
                const minDiff = isFuture ? -row.min_price_diff_from_today : row.min_price_diff_from_today;
                const maxDiff = isFuture ? -row.max_price_diff_from_today : row.max_price_diff_from_today;
                const modalDiff = isFuture ? -row.modal_price_diff_from_today : row.modal_price_diff_from_today;

                return (
                  <View key={index} style={styles.analyticsCard}>
                    <Text style={styles.cardTitle}>📈 {row.label}</Text>
                    <Text style={styles.labelDate}>{row.date}</Text>
                    <Text style={styles.price}>Min: ₹{row.min_price.toFixed(2)} <Text style={[styles.diff, minDiff >= 0 ? styles.positive : styles.negative]}>{formatDiff(minDiff)}</Text></Text>
                    <Text style={styles.price}>Max: ₹{row.max_price.toFixed(2)} <Text style={[styles.diff, maxDiff >= 0 ? styles.positive : styles.negative]}>{formatDiff(maxDiff)}</Text></Text>
                    <Text style={styles.price}>Modal: ₹{row.modal_price.toFixed(2)} <Text style={[styles.diff, modalDiff >= 0 ? styles.positive : styles.negative]}>{formatDiff(modalDiff)}</Text></Text>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => handleNavPress('Home')}>
            <MaterialCommunityIcons name="home" size={24} color={COLORS.white} />
            <Text style={styles.navText}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => handleNavPress('EcokisanAgent')}>
            <MaterialCommunityIcons name="robot-outline" size={24} color={textOffWhite} />
            <Text style={[styles.navText, { color: textOffWhite }]}>Chatbot</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.navItem, styles.activeNavItem]} onPress={() => handleNavPress('Market')}>
            <MaterialCommunityIcons name="storefront" size={24} color={COLORS.primaryGreen} />
            <Text style={[styles.navText, styles.activeNavText]}>Market</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => handleNavPress('Profile')}>
            <MaterialCommunityIcons name="account" size={24} color={COLORS.white} />
            <Text style={styles.navText}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#2e6b21' },
  container: { flex: 1, backgroundColor: '#2e6b21' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 5 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.white },
  backButton: { padding: 8 },
  mainContent: { padding: 16, paddingBottom: 90 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: COLORS.white, marginBottom: 16 },
  subtitle: { fontSize: 14, fontWeight: '400', color: COLORS.white, marginBottom: 10 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', aspectRatio: 1, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 16, padding: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  cardIcon: { marginBottom: 8, color: '#074823ff' },
  cardName: { fontSize: 14, fontWeight: '500', textAlign: 'center', color: '#fff' },

  dropdownContainer: { marginBottom: 24, zIndex: 1000 },
  picker: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 10, color: '#000' },
  pickerItem: { fontSize: 16, color: '#000' },

  analyticsSection: { marginTop: 16 },
  analyticsCard: { backgroundColor: '#fefefe', borderRadius: 15, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  labelDate: { fontSize: 12, color: '#555', marginBottom: 8 },
  price: { fontSize: 14, marginBottom: 4 },
  diff: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, fontWeight: 'bold', color: '#fff' },
  positive: { backgroundColor: '#4caf50' },
  negative: { backgroundColor: '#f44336' },

  infoCard: { backgroundColor: 'rgba(255,255,255,0.15)', padding: 12, borderRadius: 10, marginBottom: 16 },
  infoText: { fontSize: 14, color: COLORS.white, marginBottom: 4 },
  highlight: { fontWeight: 'bold', color: COLORS.white },

  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 12, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.1)', position: 'absolute', bottom: 0, left: 0, right: 0 },
  navItem: { alignItems: 'center', flex: 1 },
  navText: { fontSize: 10, color: COLORS.white, marginTop: 4 },
  activeNavItem: {},
  activeNavText: { color: COLORS.primaryGreen, fontWeight: 'bold' },

  refreshButton: { backgroundColor: COLORS.primaryGreen, padding: 12, borderRadius: 10, alignItems: 'center', marginBottom: 16 },
  refreshText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 },
});
