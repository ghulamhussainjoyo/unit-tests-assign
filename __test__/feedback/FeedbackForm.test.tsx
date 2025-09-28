import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { FeedbackForm } from "@/components/FeedbackForm";

const AsyncStorage = require("@react-native-async-storage/async-storage");
const alertSpy = jest.spyOn(require("react-native").Alert, "alert");

jest.mock("react-native/Libraries/Animated/NativeAnimatedHelper");

jest.mock("@react-native-async-storage/async-storage", () => {
  let store: Record<string, string> = {};
  return {
    setItem: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
    getItem: jest.fn(async (key: string) => store[key] ?? null),
    removeItem: jest.fn(async (key: string) => {
      delete store[key];
    }),
    __reset: () => {
      store = {};
    },
  };
});

let consoleErrorSpy: jest.SpyInstance;

beforeEach(() => {
  AsyncStorage.__reset?.();
  jest.clearAllMocks();

  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleErrorSpy.mockRestore();
});

it("Test form validation (star rating required; comment optional)", async () => {
  const { getByTestId } = render(<FeedbackForm />);

  await waitFor(() => {
    expect(getByTestId("save-button")).toBeTruthy();
  });

  const saveBtn = getByTestId("save-button");
  expect(
    saveBtn.props.accessibilityState?.disabled || saveBtn.props.disabled
  ).toBe(true);

  const star3 = getByTestId("star-3");
  fireEvent.press(star3);

  expect(
    saveBtn.props.accessibilityState?.disabled || saveBtn.props.disabled
  ).not.toBe(true);
});

it("Test submitting the form saves data correctly to local storage.", async () => {
  const onSave = jest.fn();
  const { getByTestId } = render(<FeedbackForm onSave={onSave} />);

  await waitFor(() => {
    expect(getByTestId("save-button")).toBeTruthy();
  });

  fireEvent.press(getByTestId("star-4"));
  fireEvent.changeText(getByTestId("comment-input"), "Great app!");
  fireEvent.press(getByTestId("save-button"));

  await waitFor(() => {
    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({ rating: 4, comment: "Great app!" });
    expect(alertSpy).toHaveBeenCalledWith(
      "Success",
      "Your feedback has been saved successfully!",
      [{ text: "OK" }]
    );
  });
});

it("Test loading saved data when revisiting the form.", async () => {
  await AsyncStorage.setItem(
    "user_feedback",
    JSON.stringify({ rating: 5, comment: "Persisted" })
  );

  const { getByTestId, findByDisplayValue } = render(<FeedbackForm />);

  await waitFor(() => {
    expect(getByTestId("save-button")).toBeTruthy();
  });

  await findByDisplayValue("Persisted");

  fireEvent.press(getByTestId("star-5"));
  const saveBtn = getByTestId("save-button");
  expect(
    saveBtn.props.accessibilityState?.disabled || saveBtn.props.disabled
  ).not.toBe(true);
});

it("shows error alert if save fails", async () => {
  (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error("fail"));

  const { getByTestId } = render(<FeedbackForm />);

  await waitFor(() => {
    expect(getByTestId("save-button")).toBeTruthy();
  });

  fireEvent.press(getByTestId("star-2"));
  fireEvent.changeText(getByTestId("comment-input"), "Err case");
  fireEvent.press(getByTestId("save-button"));

  await waitFor(() => {
    expect(alertSpy).toHaveBeenCalledWith(
      "Error",
      "Failed to save feedback. Please try again.",
      [{ text: "OK" }]
    );
  });

  expect(consoleErrorSpy).toHaveBeenCalled();
});

it("Test handling of failed storage operations.", async () => {
  (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(
    new Error("load-fail")
  );

  const { getByTestId } = render(<FeedbackForm />);

  await waitFor(() => {
    expect(getByTestId("clear-button")).toBeTruthy();
  });

  fireEvent.press(getByTestId("clear-button"));

  await waitFor(() => {
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith("user_feedback");
    expect(alertSpy).toHaveBeenCalled();
  });

  expect(consoleErrorSpy).toHaveBeenCalled();
});
