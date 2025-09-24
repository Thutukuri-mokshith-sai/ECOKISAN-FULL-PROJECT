import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Card, Paragraph, Title, List } from 'react-native-paper';

// Replace this with your actual API endpoint
const API_URL = 'https://ecokisan-disease.onrender.com/predict';

export default function LeafImageDetection() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const pickImage = async (fromCamera) => {
    try {
      let permissionResult;
      if (fromCamera) {
        permissionResult = await ImagePicker.requestCameraPermissionsAsync();
        if (permissionResult.granted === false) {
          Alert.alert('Permission required', 'We need camera permission to take a photo.');
          return;
        }
      } else {
        permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted === false) {
          Alert.alert('Permission required', 'We need gallery permission to upload an image.');
          return;
        }
      }

      let pickerResult = fromCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
          });

      if (!pickerResult.canceled) {
        setImage(pickerResult.assets[0].uri);
        setResult(null); // Clear previous result
        setError(null); // Clear previous error
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('Error', 'An error occurred while picking the image.');
    }
  };

  const predictDisease = async () => {
    if (!image) {
      Alert.alert('Image missing', 'Please select or capture a leaf image first.');
      return;
    }

    setLoading(true);
    setError(null);

    const uriParts = image.split('.');
    const fileType = uriParts[uriParts.length - 1];
    const formData = new FormData();
    formData.append('image', {
      uri: image,
      name: `photo.${fileType}`,
      type: `image/${fileType}`,
    });

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Prediction failed. Please try again.');
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderDetails = (details, listTitle) => (
    <View style={styles.card}>
      <List.Accordion
        title={listTitle}
        left={() => <MaterialCommunityIcons name="leaf" size={24} color="#666" />}
        expanded={expandedSections[listTitle]}
        onPress={() => toggleSection(listTitle)}
        style={{ backgroundColor: 'transparent' }}
        titleStyle={styles.accordionTitle}
      >
        <List.Section>
          {details.map((item, index) => (
            <List.Item
              key={index}
              title={
                item.name
                  ? `${item.name}: ${item.application} (Dosage: ${item.dosage})`
                  : item
              }
              description={
                item.brand_examples
                  ? `Brand Examples: ${item.brand_examples.join(', ')}`
                  : null
              }
              style={styles.listItem}
              titleStyle={styles.listItemText}
              descriptionStyle={styles.listItemDescription}
            />
          ))}
        </List.Section>
      </List.Accordion>
    </View>
  );

  return (
    <LinearGradient
      colors={['#c8e6c9', '#e8f5e9']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.content}>
          <Text style={styles.title}>🌱 Leaf Disease Prediction</Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={() => pickImage(false)}>
              <MaterialCommunityIcons name="image-plus" size={24} color="#fff" />
              <Text style={styles.buttonText}>Upload Image</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={() => pickImage(true)}>
              <MaterialCommunityIcons name="camera" size={24} color="#fff" />
              <Text style={styles.buttonText}>Capture Photo</Text>
            </TouchableOpacity>
          </View>

          {image && <Image source={{ uri: image }} style={styles.imagePreview} />}

          <TouchableOpacity
            style={[styles.predictButton, loading && styles.predictButtonDisabled]}
            onPress={predictDisease}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <MaterialCommunityIcons name="microscope" size={24} color="#fff" />
                <Text style={styles.predictButtonText}>Predict Disease</Text>
              </>
            )}
          </TouchableOpacity>

          {error && <Text style={styles.errorText}>{error}</Text>}

          {result && (
            <View style={styles.resultContainer}>
              <Title style={styles.resultTitle}>Prediction Result</Title>

              <Card style={styles.resultCard}>
                <Card.Content>
                  <Paragraph style={styles.label}>Label: <Text style={styles.labelText}>{result.label}</Text></Paragraph>
                  <Paragraph style={styles.label}>Confidence: <Text style={styles.confidenceText}>{result.confidence.toFixed(2)}%</Text></Paragraph>
                </Card.Content>
              </Card>

              {result.disease_details.symptoms && result.disease_details.symptoms.length > 0 &&
                renderDetails(result.disease_details.symptoms, 'Symptoms')
              }
              {result.disease_details.prevention && result.disease_details.prevention.length > 0 &&
                renderDetails(result.disease_details.prevention, 'Prevention')
              }
              {result.disease_details.safety_tips && result.disease_details.safety_tips.length > 0 &&
                renderDetails(result.disease_details.safety_tips, 'Safety Tips')
              }
              {result.disease_details.organic_alternatives && result.disease_details.organic_alternatives.length > 0 &&
                renderDetails(result.disease_details.organic_alternatives, 'Organic Alternatives')
              }
              {result.disease_details.treatments && result.disease_details.treatments.length > 0 &&
                renderDetails(result.disease_details.treatments, 'Treatments')
              }
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  content: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#388e3c',
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#66bb6a',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 10,
    fontSize: 16,
  },
  imagePreview: {
    width: '100%',
    height: 250,
    resizeMode: 'contain',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 20,
    backgroundColor: '#f5f5f5',
  },
  predictButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976d2',
    paddingVertical: 15,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  predictButtonDisabled: {
    backgroundColor: '#b0bec5',
  },
  predictButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 10,
    fontSize: 18,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginTop: 15,
    fontSize: 16,
  },
  resultContainer: {
    marginTop: 30,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4caf50',
    marginBottom: 15,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: '#e8f5e9',
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    color: '#555',
  },
  labelText: {
    fontWeight: 'bold',
    color: '#2196f3',
  },
  confidenceText: {
    fontWeight: 'bold',
    color: '#43a047',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  accordionTitle: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 18,
  },
  listItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 5,
    paddingVertical: 10,
  },
  listItemText: {
    fontSize: 14,
    color: '#444',
  },
  listItemDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
  },
});