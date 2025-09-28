import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { StarRating } from "./StarRating";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

interface FeedbackData {
  rating: number;
  comment: string;
}

interface FeedbackFormProps {
  onSave?: (feedback: FeedbackData) => void;
}

const STORAGE_KEY = "user_feedback";

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSave }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Load saved feedback data on component mount

  const loadSavedFeedback = async () => {
    try {
      setIsLoading(true);
      const savedFeedback = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedFeedback) {
        const parsedFeedback: FeedbackData = JSON.parse(savedFeedback);
        setRating(parsedFeedback.rating);
        setComment(parsedFeedback.comment);
      }
    } catch (error) {
      console.error("Error loading saved feedback:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveFeedback = async () => {
    try {
      setIsLoading(true);
      const feedbackData: FeedbackData = {
        rating,
        comment: comment.trim(),
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackData));

      Alert.alert("Success", "Your feedback has been saved successfully!", [
        { text: "OK" },
      ]);

      onSave?.(feedbackData);
    } catch (error) {
      console.error("Error saving feedback:", error);
      Alert.alert("Error", "Failed to save feedback. Please try again.", [
        { text: "OK" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearFeedback = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setRating(0);
      setComment("");
      Alert.alert("Cleared", "Your feedback has been cleared.", [
        { text: "OK" },
      ]);
    } catch (error) {
      console.error("Error clearing feedback:", error);
    }
  };

  const handleSave = () => {
    if (rating === 0) {
      Alert.alert(
        "Rating Required",
        "Please provide a rating before saving your feedback.",
        [{ text: "OK" }]
      );
      return;
    }
    saveFeedback();
  };

  useEffect(() => {
    loadSavedFeedback();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Feedback Form</Text>

      {/* Star Rating Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rate your experience</Text>
        <StarRating
          rating={rating}
          onRatingChange={setRating}
          maxStars={5}
          size={32}
        />
        {rating > 0 && (
          <Text style={styles.ratingText}>
            {rating} star{rating !== 1 ? "s" : ""} selected
          </Text>
        )}
      </View>

      {/* Comment Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comments (Optional)</Text>
        <TextInput
          style={styles.commentInput}
          placeholder="Share your thoughts, suggestions, or feedback..."
          placeholderTextColor="#999"
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          testID="comment-input"
        />
        <Text style={styles.characterCount}>{comment.length} characters</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <Pressable
          style={[styles.button, styles.clearButton]}
          onPress={clearFeedback}
          testID="clear-button"
        >
          <Text style={styles.clearButtonText}>Clear</Text>
        </Pressable>

        <Pressable
          style={[
            styles.button,
            styles.saveButton,
            rating === 0 && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={rating === 0}
          testID="save-button"
        >
          <Text
            style={[
              styles.saveButtonText,
              rating === 0 && styles.disabledButtonText,
            ]}
          >
            Save Feedback
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  content: {
    padding: 20,
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 30,
    textAlign: "center",
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 15,
  },
  ratingText: {
    fontSize: 14,
    color: "#666",
    marginTop: 10,
    // textAlign: "",
  },
  commentInput: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#F8F9FA",
    minHeight: 120,
  },
  characterCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 5,
  },
  buttonContainer: {
    gap: 15,
    marginTop: "auto",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  clearButton: {
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  saveButton: {
    backgroundColor: Colors.accent,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  disabledButton: {
    backgroundColor: "#E0E0E0",
  },
  disabledButtonText: {
    color: "#999",
  },
});
