import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Platform, Alert, TextInput 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const apiKey = "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b";
const baseUrl = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";

const MarketPriceFetcher = () => {
  const navigation = useNavigation();

  const [states] = useState([
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan",
    "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ]);

  const [state, setState] = useState("");
  const [districts, setDistricts] = useState([]);
  const [district, setDistrict] = useState("");
  const [commodities, setCommodities] = useState([]);
  const [commodity, setCommodity] = useState("");
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [error, setError] = useState(null);
  const [filterText, setFilterText] = useState("");

  async function fetchData(params = {}) {
    setLoading(true);
    setError(null);
    try {
      const url = new URL(baseUrl);
      url.searchParams.append("api-key", apiKey);
      url.searchParams.append("format", "json");
      url.searchParams.append("limit", "100");

      for (const key in params) {
        if (params[key]) url.searchParams.append(key, params[key]);
      }

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      setLoading(false);
      return data.records || [];
    } catch (err) {
      console.error(err);
      setError("Failed to fetch data. Please try again later.");
      setLoading(false);
      return [];
    }
  }

  async function populateDropdown(setter, field, filters = {}) {
    const records = await fetchData(filters);
    const uniqueValues = [...new Set(records.map(r => r[field]).filter(Boolean))];
    uniqueValues.sort();
    setter(uniqueValues);
  }

  useEffect(() => {
    if (state) {
      populateDropdown(setDistricts, "district", { "filters[state.keyword]": state });
      setDistrict("");
      setCommodities([]);
    }
  }, [state]);

  useEffect(() => {
    if (district) {
      populateDropdown(setCommodities, "commodity", {
        "filters[state.keyword]": state,
        "filters[district]": district
      });
      setCommodity("");
    }
  }, [district]);

  async function loadData() {
    if (!state || !district || !commodity) {
      Alert.alert("Missing Selection", "Please select a state, district, and commodity.");
      return;
    }

    setLoading(true);
    const filters = {
      "filters[state.keyword]": state,
      "filters[district]": district,
      "filters[commodity]": commodity,
    };
    const recs = await fetchData(filters);
    setRecords(recs);
    setLoading(false);
  }

  const filteredRecords = records.filter(record =>
    Object.values(record).some(value =>
      String(value).toLowerCase().includes(filterText.toLowerCase())
    )
  );

  return (
    <LinearGradient colors={['#a8e063', '#56ab2f']} style={styles.gradientContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          
          {/* Header with Back Button */}
          <View style={styles.headingContainer}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.heading}>Commodity Prices 🌾</Text>
          </View>

          {/* State Picker */}
          <Text style={styles.selectionText}>Select State</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={state}
              onValueChange={(val) => setState(val)}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="-- Select State --" value="" />
              {states.map(s => <Picker.Item key={s} label={s} value={s} />)}
            </Picker>
          </View>

          {/* District Picker */}
          {state ? (
            <>
              <Text style={styles.selectionText}>Select District</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={district}
                  onValueChange={(val) => setDistrict(val)}
                  style={styles.picker}
                  itemStyle={styles.pickerItem}
                >
                  <Picker.Item label="-- Select District --" value="" />
                  {districts.map(d => <Picker.Item key={d} label={d} value={d} />)}
                </Picker>
              </View>
            </>
          ) : null}

          {/* Commodity Picker */}
          {district ? (
            <>
              <Text style={styles.selectionText}>Select Commodity</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={commodity}
                  onValueChange={(val) => setCommodity(val)}
                  style={styles.picker}
                  itemStyle={styles.pickerItem}
                >
                  <Picker.Item label="-- Select Commodity --" value="" />
                  {commodities.map(c => <Picker.Item key={c} label={c} value={c} />)}
                </Picker>
              </View>
            </>
          ) : null}

          {/* Fetch Data Button */}
          <TouchableOpacity
            style={[styles.button, (!state || !district || !commodity) && styles.buttonDisabled]}
            onPress={loadData}
            disabled={!state || !district || !commodity}
          >
            <MaterialCommunityIcons name="currency-inr" size={24} color="#56ab2f" />
            <Text style={styles.buttonText}>Get Prices</Text>
          </TouchableOpacity>

          {loading && <ActivityIndicator size="large" color="#fff" style={styles.loader} />}

          {/* Display Error Message */}
          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Filter Text Input */}
          {records.length > 0 && (
            <View style={styles.filterContainer}>
              <MaterialCommunityIcons name="magnify" size={24} color="#fff" style={styles.filterIcon} />
              <TextInput
                style={styles.filterInput}
                placeholder="Filter results..."
                placeholderTextColor="#ddd"
                value={filterText}
                onChangeText={setFilterText}
              />
            </View>
          )}

          {/* Table */}
          {records.length > 0 && (
            <ScrollView horizontal style={styles.tableScrollView}>
              <View style={styles.tableContainer}>
                <View style={styles.tableHeader}>
                  {["State", "District", "Market", "Commodity", "Variety", "Grade", "Min Price", "Max Price", "Modal Price"].map(h => (
                    <Text key={h} style={styles.headerCell}>{h}</Text>
                  ))}
                </View>
                <View>
                  {filteredRecords.length > 0 ? (
                    filteredRecords.map((r, i) => (
                      <View key={i} style={[styles.priceRow, i % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                        <Text style={styles.priceCell}>{r.state}</Text>
                        <Text style={styles.priceCell}>{r.district}</Text>
                        <Text style={styles.priceCell}>{r.market}</Text>
                        <Text style={styles.priceCell}>{r.commodity}</Text>
                        <Text style={styles.priceCell}>{r.variety}</Text>
                        <Text style={styles.priceCell}>{r.grade}</Text>
                        <Text style={styles.priceCell}>{r.min_price}</Text>
                        <Text style={styles.priceCell}>{r.max_price}</Text>
                        <Text style={styles.priceCell}>{r.modal_price}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noDataText}>No matching records found.</Text>
                  )}
                </View>
              </View>
            </ScrollView>
          )}

          {!loading && records.length === 0 && (
            <Text style={styles.noDataText}>Select your filters and tap "Get Prices" to view data.</Text>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 10,
    marginRight: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  selectionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 5,
  },
  pickerWrapper: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    color: '#1b1111ff',
  },
  pickerItem: {
    color: '#000',
    backgroundColor: '#fff',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: '#56ab2f',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  loader: {
    marginTop: 20,
  },
  errorText: {
    color: '#ff4d4d',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    marginTop: 20,
    paddingHorizontal: 10,
  },
  filterIcon: {
    marginRight: 5,
  },
  filterInput: {
    flex: 1,
    height: 40,
    color: '#fff',
  },
  tableScrollView: {
    marginTop: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tableContainer: {
    flexDirection: 'column',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingVertical: 10,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  headerCell: {
    flex: 1,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    paddingHorizontal: 5,
    minWidth: 100,
  },
  priceRow: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  evenRow: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  oddRow: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  priceCell: {
    flex: 1,
    color: '#fff',
    textAlign: 'center',
    paddingHorizontal: 5,
    minWidth: 100,
  },
  noDataText: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    fontStyle: 'italic',
  },
});

export default MarketPriceFetcher;