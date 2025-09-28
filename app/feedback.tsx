import { Stack } from "expo-router";
import { FeedbackForm } from "@/components/FeedbackForm";

export default function FeedbackScreen() {
  const handleSave = (feedback: { rating: number; comment: string }) => {
    console.log("Feedback saved:", feedback);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "Feedback",
          headerTitle: "Feedback",
        }}
      />
      <FeedbackForm onSave={handleSave} />
    </>
  );
}
