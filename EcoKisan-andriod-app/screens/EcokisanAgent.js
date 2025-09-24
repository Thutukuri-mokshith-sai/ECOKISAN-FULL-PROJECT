import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, useWindowDimensions, Picker } from 'react-native';
import { marked } from 'marked';
import * as Speech from 'expo-speech';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native'; // 👈 Import the navigation hook

const EcokisanAgent = () => {
  const [userInput, setUserInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');

  const scrollViewRef = useRef();
  const navigation = useNavigation(); // 👈 Use the hook to get the navigation object
  const { width } = useWindowDimensions(); // 👈 Use the hook for responsive dimensions

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [chatHistory]);

  const appendMessage = (message, sender) => {
    setChatHistory(prevChatHistory => [...prevChatHistory, { message, sender }]);
  };

  const speak = (text) => {
    if (Speech.isSpeakingAsync()) {
      Speech.stop();
    }
    Speech.speak(text, {
      language: selectedLanguage,
    });
  };

  const sendMessage = async (prompt) => {
    const trimmedPrompt = prompt || userInput.trim();
    if (!trimmedPrompt) return;

    appendMessage(trimmedPrompt, 'user');
    setUserInput('');

    appendMessage('Thinking...', 'ai');

    try {
      const aiResponse = await fetch('https://ecokisan-disease.onrender.com/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmedPrompt, model: 'openai/gpt-oss-20b', lang: selectedLanguage }),
      });

      if (!aiResponse.ok) {
        const errorText = await aiResponse.text();
        throw new Error(`AI server error ${aiResponse.status}: ${errorText}`);
      }

      const aiData = await aiResponse.json();
      const aiResponseText = aiData.response || 'No report generated.';
      
      setChatHistory(prevChatHistory => 
        prevChatHistory.map((msg, index) => 
          index === prevChatHistory.length - 1 ? { ...msg, message: aiResponseText, isMarkdown: true } : msg
        )
      );

      speak(aiResponseText);

    } catch (err) {
      console.error('Prediction failed:', err);
      setChatHistory(prevChatHistory => 
        prevChatHistory.map((msg, index) => 
          index === prevChatHistory.length - 1 ? { ...msg, message: 'Request failed. Check your network and backend.' } : msg
        )
      );
      speak('Request failed. Check your network and backend.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Use a responsive width for the chat container */}
      <View style={[styles.chatContainer, { width: width > 600 ? 400 : '95%' }]}>
        <View style={styles.chatHeader}>
          {/* 👈 Use navigation.goBack() for the back button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navArrow}>
            <Ionicons name="chevron-back-outline" size={30} color="#f0f0f0" />
          </TouchableOpacity>
          <Text style={styles.headerText}>AI Chatbot</Text>
          <View style={styles.languageSelector}>
            <Text style={styles.languageLabel}>Language:</Text>
            <Picker
              selectedValue={selectedLanguage}
              style={styles.picker}
              onValueChange={(itemValue) => setSelectedLanguage(itemValue)}
            >
              <Picker.Item label="English" value="en-US" />
              <Picker.Item label="Tamil" value="ta-IN" />
              <Picker.Item label="Telugu" value="te-IN" />
            </Picker>
          </View>
        </View>
        <ScrollView style={styles.chatHistory} ref={scrollViewRef}>
          {chatHistory.map((item, index) => (
            <View
              key={index}
              style={[
                styles.message,
                item.sender === 'user' ? styles.userMessage : styles.aiMessage,
              ]}
            >
              {item.isMarkdown ? (
                <Text style={styles.markdownText}>
                  {marked.parse(item.message)}
                </Text>
              ) : (
                <Text>{item.message}</Text>
              )}
            </View>
          ))}
        </ScrollView>
        <View style={styles.chatInputArea}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            value={userInput}
            onChangeText={setUserInput}
            onSubmitEditing={() => sendMessage()}
          />
          <TouchableOpacity style={styles.sendButton} onPress={() => sendMessage()}>
            <Text style={styles.buttonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2e6b21',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatContainer: {
    // This is now dynamic based on useWindowDimensions
    height: '90%', // Use percentage for height responsiveness
    maxWidth: 600, // Optional: Add a max width for large screens
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    backgroundColor: '#2e6b21', // Added background color for header
  },
  navArrow: {
    marginRight: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f0f0f0',
    flex: 1, // To make the text take up available space
    textAlign: 'center', // Center the header text
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageLabel: {
    marginRight: 5,
    color: '#f0f0f0', // Make the text color visible on the dark background
  },
  picker: {
    height: 40,
    width: 120,
    color: '#f0f0f0', // For iOS
    backgroundColor: '#3a8b2c', // Better visibility
  },
  chatHistory: {
    flex: 1,
    padding: 15,
  },
  message: {
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    maxWidth: '80%',
  },
  userMessage: {
    backgroundColor: '#007bff',
    color: 'white',
    alignSelf: 'flex-end',
  },
  aiMessage: {
    backgroundColor: '#e0e0e0',
    color: '#333',
    alignSelf: 'flex-start',
  },
  markdownText: {
    // Basic styling for markdown content
  },
  chatInputArea: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    marginRight: 10,
  },
  sendButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#007bff',
    borderRadius: 20,
  },
  buttonText: {
    color: 'white',
  },
});

export default EcokisanAgent;