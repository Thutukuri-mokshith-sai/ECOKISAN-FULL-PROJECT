import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker'; 
import { FontAwesome5, FontAwesome6 } from '@expo/vector-icons'; // UPDATED IMPORT
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const YieldAndProfitPrediction = () => {
  const navigation = useNavigation();

  const [crop, setCrop] = useState('');
  const [area, setArea] = useState('1');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [autoValues, setAutoValues] = useState({
    soil_pH: 7,
    soil_OC_gkg: 5,
    cum_rainfall_mm: 500,
    rainfall: 50,
    temperature: 25,
  });

  const requests = {
    "Paddy(Dhan)(Common)": { "District Name": "Kurnool", "Market Name": "Atmakur", "Commodity": "Paddy(Dhan)(Common)", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Wheat": { "District Name": "Betul", "Market Name": "Betul", "Commodity": "Wheat", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Tomato": { "District Name": "Chittor", "Market Name": "Madanapalli", "Commodity": "Tomato", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Maize": { "District Name": "Aligarh", "Market Name": "Atrauli", "Commodity": "Maize", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Sugarcane": { "District Name": "Erode", "Market Name": "Chithode", "Commodity": "Sugarcane", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Soyabean": { "District Name": "Mysore", "Market Name": "Mysore (Bandipalya)", "Commodity": "Soyabean", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Groundnut": { "District Name": "Nellore", "Market Name": "Venkatagiri", "Commodity": "Groundnut", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 },
    "Sunflower": { "District Name": "Kurukshetra", "Market Name": "Shahabad", "Commodity": "Sunflower", "Variety": "Hybrid", "Grade": "FAQ", "day": 24, "month": 9, "year": 2025 }
  };

  const cropMultipliers = {
    "Paddy(Dhan)(Common)": 2.5,
    "Wheat": 3.0,
    "Tomato": 1.8,
    "Maize": 2.2,
    "Sugarcane": 4.0,
    "Soyabean": 2.3,
    "Groundnut": 1.9,
    "Sunflower": 2.1,
  };

  const cropMapping = {
    "Paddy(Dhan)(Common)": "paddy",
    "Wheat": "wheat",
    "Tomato": "tomato",
    "Maize": "maize",
    "Sugarcane": "sugarcane",
    "Soyabean": "soybean",
    "Groundnut": "groundnut",
    "Sunflower": "sunflower",
  };

  const lat = 13.8069, lon = 79.8267;
  const formatDate = (d) => d.toISOString().split("T")[0];
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(endDate.getMonth() - 3);

  const handleGoHome = () => {
    navigation.goBack();
  };

  const fetchSoil = async () => {
    try {
      const res = await fetch(`https://rest-sisindia.isric.org/sisindia/v1.0/properties/query/gridded?lon=${lon}&lat=${lat}`);
      const data = await res.json();
      const props = data.features?.[0]?.properties?.soil_properties;
      setAutoValues((prev) => ({
        ...prev,
        soil_pH: props?.pH?.value ?? 7,
        soil_OC_gkg: props?.oc?.value ?? 5,
      }));
    } catch {
      setAutoValues((prev) => ({ ...prev, soil_pH: 7, soil_OC_gkg: 5 }));
    }
  };

  const fetchWeather = async () => {
    try {
      const res = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${formatDate(
          startDate
        )}&end_date=${formatDate(endDate)}&daily=precipitation_sum,temperature_2m_mean&timezone=auto`
      );
      const data = await res.json();
      const dailyRain = data.daily.precipitation_sum;
      const dailyTemp = data.daily.temperature_2m_mean;
      setAutoValues((prev) => ({
        ...prev,
        cum_rainfall_mm: dailyRain.reduce((a, b) => a + b, 0),
        rainfall: dailyRain[dailyRain.length - 1] ?? 0,
        temperature: dailyTemp.reduce((a, b) => a + b, 0) / dailyTemp.length,
      }));
    } catch {
      setAutoValues((prev) => ({ ...prev, cum_rainfall_mm: 500, rainfall: 50, temperature: 25 }));
    }
  };

  const generateFullReport = async () => {
    if (!crop || isNaN(parseFloat(area))) {
      setError('Please select a crop and enter a valid cultivated area.');
      setReport(null);
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      await Promise.all([fetchSoil(), fetchWeather()]);

      // Yield Prediction
      const mappedCrop = cropMapping[crop];
      const yieldData = {
        district: "Unknown",
        crop: mappedCrop,
        area_ha: parseFloat(area),
        production_tonnes: 1,
        gdd: 1500,
        ndvi_auc: 0.5,
        ndvi_count: 10,
        ndvi_max: 0.8,
        ndvi_mean: 0.5,
        soil_moisture: 0.2,
        ...autoValues,
      };

      const yieldRes = await fetch("https://ecokisan-ml.onrender.com/yield_prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(yieldData),
      });
      const yieldResult = await yieldRes.json();
      const multiplier = cropMultipliers[crop] || 2.5;
      const finalPrediction_tph = yieldResult.prediction * multiplier;
      const predictedTotalYield_t = finalPrediction_tph * parseFloat(area);

      // Price Prediction
      const priceRes = await fetch("https://ecokisan-ml.onrender.com/predict_prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requests[crop]),
      });
      const priceResult = await priceRes.json();
      const modalPrice = priceResult["Modal Price"];

      // Financial Report
      const totalQuintals = predictedTotalYield_t * 10;
      const totalValue = totalQuintals * modalPrice;
      const totalExpenses = totalValue * 0.75;
      const profit = totalValue * 0.25;
      const round100 = (num) => Math.round(num / 100) * 100;

      const reportData = {
        crop,
        area: parseFloat(area),
        predictedYield: finalPrediction_tph.toFixed(2),
        totalProduction: predictedTotalYield_t.toFixed(2),
        totalQuintals: totalQuintals.toFixed(2),
        modalPrice: modalPrice.toFixed(2),
        totalRevenue: round100(totalValue),
        totalExpenses: round100(totalExpenses),
        profit: round100(profit),
        breakdown: {
          "Pre-Harvest": {
            "Land Preparation": round100(totalExpenses * 0.10),
            "Inputs (Seeds/Fertilizers/Pesticides)": round100(totalExpenses * 0.20),
            "Irrigation": round100(totalExpenses * 0.10),
          },
          "Harvest & Post-Harvest": {
            "Labor": round100(totalExpenses * 0.10),
            "Machinery": round100(totalExpenses * 0.05),
            "Transportation": round100(totalExpenses * 0.05),
            "Storage": round100(totalExpenses * 0.05),
          },
          "Other Operating Expenses": {
            "Repairs": round100(totalExpenses * 0.03),
            "Debt": round100(totalExpenses * 0.04),
            "Insurance": round100(totalExpenses * 0.03),
          },
        },
      };
      setReport(reportData);
    } catch (e) {
      setError(`❌ Error: ${e.message}. Make sure your local server is running.`);
    } finally {
      setLoading(false);
    }
  };

  const renderExpenseList = (expenses) => (
    <View style={styles.expenseBreakdown}>
      <Text style={styles.subHeading}>Expense Breakdown</Text>
      <View style={styles.expenseCategory}>
        <Text style={styles.expenseHeading}>
          <FontAwesome6 name="seedling" size={16} color={colors.secondary} /> Pre-Harvest Costs
        </Text>
        {Object.entries(expenses["Pre-Harvest"]).map(([key, value]) => (
          <View key={key} style={styles.expenseItem}>
            <FontAwesome5 name="check-circle" size={14} color={colors.accent} style={styles.expenseIcon} />
            <Text style={styles.expenseText}>{key}:</Text>
            <Text style={styles.expenseAmount}>₹{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.expenseCategory}>
        <Text style={styles.expenseHeading}>
          <FontAwesome6 name="truck-field" size={16} color={colors.secondary} /> Harvest & Post-Harvest Costs
        </Text>
        {Object.entries(expenses["Harvest & Post-Harvest"]).map(([key, value]) => (
          <View key={key} style={styles.expenseItem}>
            <FontAwesome5 name="check-circle" size={14} color={colors.accent} style={styles.expenseIcon} />
            <Text style={styles.expenseText}>{key}:</Text>
            <Text style={styles.expenseAmount}>₹{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.expenseCategory}>
        <Text style={styles.expenseHeading}>
          <FontAwesome6 name="dollar-sign" size={16} color={colors.secondary} /> Other Operating Expenses
        </Text>
        {Object.entries(expenses["Other Operating Expenses"]).map(([key, value]) => (
          <View key={key} style={styles.expenseItem}>
            <FontAwesome5 name="check-circle" size={14} color={colors.accent} style={styles.expenseIcon} />
            <Text style={styles.expenseText}>{key}:</Text>
            <Text style={styles.expenseAmount}>₹{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={['#4c8686', '#a0dbdb']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.backButton}>
          <TouchableOpacity onPress={handleGoHome}>
            <FontAwesome5 name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <Text style={styles.heading}>Yield & Profit Prediction</Text>

        <View style={styles.inputCard}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Crop</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={crop}
                onValueChange={(itemValue) => setCrop(itemValue)}
                style={styles.picker}
                itemStyle={{ color: '#fff' }}
              >
                <Picker.Item label="--Select--" value="" />
                {Object.keys(requests).map((c) => (
                  <Picker.Item key={c} label={c} value={c} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Cultivated Area (ha)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="1"
              placeholderTextColor="#ddd"
              onChangeText={setArea}
              value={area}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={generateFullReport} disabled={loading}>
          <Text style={styles.buttonText}>Generate Report</Text>
        </TouchableOpacity>

        {loading && <ActivityIndicator size="large" color="#fff" style={styles.loader} />}

        {error && <Text style={styles.error}>{error}</Text>}

        {report && (
          <View style={styles.reportCard}>
            <Text style={styles.reportTitle}>Financial Report</Text>
            <View style={styles.reportSummary}>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="seedling" size={20} color={colors.primary} />
                <Text style={styles.summaryLabel}>Crop:</Text>
                <Text style={styles.summaryValue}>{report.crop}</Text>
              </View>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="chart-bar" size={20} color={colors.primary} />
                <Text style={styles.summaryLabel}>Total Production:</Text>
                <Text style={styles.summaryValue}>{report.totalProduction} t</Text>
              </View>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="rupee-sign" size={20} color={colors.primary} />
                <Text style={styles.summaryLabel}>Total Revenue:</Text>
                <Text style={[styles.summaryValue, styles.revenueText]}>₹{report.totalRevenue}</Text>
              </View>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="piggy-bank" size={20} color={colors.primary} />
                <Text style={styles.summaryLabel}>Total Expenses:</Text>
                <Text style={[styles.summaryValue, styles.expenseText]}>₹{report.totalExpenses}</Text>
              </View>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="coins" size={20} color={colors.primary} />
                <Text style={styles.summaryLabel}>Net Profit:</Text>
                <Text style={[styles.summaryValue, styles.profitText]}>₹{report.profit}</Text>
              </View>
            </View>
            {renderExpenseList(report.breakdown)}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const colors = {
  primary: '#16A085',
  secondary: '#1ABC9C',
  background: '#a0dbdb',
  text: '#2c3e50',
  lightText: '#ecf0f1',
  success: '#2ecc71',
  warning: '#f1c40f',
  danger: '#e74c3c',
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 15,
  },
  heading: {
    fontSize: 28,
    color: colors.lightText,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  inputCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    color: colors.lightText,
    marginBottom: 8,
    fontWeight: '600',
    fontSize: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: colors.lightText,
    borderRadius: 10,
    overflow: 'hidden',
  },
  picker: {
    color: colors.lightText,
    backgroundColor: 'transparent',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
    color: colors.lightText,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
  loader: {
    marginTop: 20,
  },
  error: {
    marginTop: 20,
    color: colors.danger,
    fontWeight: '600',
    textAlign: 'center',
  },
  reportCard: {
    marginTop: 30,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  reportTitle: {
    fontWeight: 'bold',
    fontSize: 22,
    color: colors.text,
    marginBottom: 15,
    textAlign: 'center',
  },
  reportSummary: {
    marginBottom: 20,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
    marginLeft: 10,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'right',
  },
  revenueText: {
    color: colors.success,
  },
  expenseText: {
    color: colors.danger,
  },
  profitText: {
    color: colors.primary,
  },
  expenseBreakdown: {
    marginTop: 10,
  },
  subHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  expenseCategory: {
    marginBottom: 15,
  },
  expenseHeading: {
    fontWeight: 'bold',
    fontSize: 16,
    color: colors.text,
    marginTop: 10,
    marginBottom: 8,
    backgroundColor: '#ecf0f1',
    padding: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 10,
    marginBottom: 5,
  },
  expenseIcon: {
    marginRight: 8,
  },
  expenseText: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  expenseAmount: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
});

export default YieldAndProfitPrediction;