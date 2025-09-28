import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { Star } from "lucide-react-native";

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  maxStars?: number;
  size?: number;
  color?: string;
  emptyColor?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  maxStars = 5,
  size = 24,
  color = "#FFD700",
  emptyColor = "#E0E0E0",
}) => {
  const handleStarPress = (starIndex: number) => {
    onRatingChange(starIndex + 1);
  };

  return (
    <View style={styles.container}>
      {Array.from({ length: maxStars }, (_, index) => {
        const isFilled = index < rating;
        return (
          <Pressable
            key={index}
            onPress={() => handleStarPress(index)}
            style={styles.star}
            testID={`star-${index + 1}`}
          >
            <Star
              size={size}
              color={isFilled ? color : emptyColor}
              fill={isFilled ? color : "transparent"}
            />
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  star: {
    padding: 2,
  },
});
