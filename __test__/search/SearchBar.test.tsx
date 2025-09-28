import React from "react";
import { render, fireEvent, act } from "@testing-library/react-native";
import { SearchBar } from "@/components/SearchBar";

jest.mock("react-native/Libraries/Animated/NativeAnimatedHelper");

jest.useFakeTimers();

describe("SearchBar", () => {
  it("renders and accepts input", () => {
    const { getByTestId } = render(<SearchBar />);
    const input = getByTestId("search-input");
    expect(input).toBeTruthy();

    fireEvent.changeText(input, "hello");
  });

  it("calls immediate and debounced handlers in correct timing", () => {
    const onImmediate = jest.fn();
    const onDebounced = jest.fn();

    const { getByTestId } = render(
      <SearchBar
        onChangeImmediate={onImmediate}
        onChangeDebounced={onDebounced}
        debounceMs={300}
      />
    );

    const input = getByTestId("search-input");

    fireEvent.changeText(input, "h");
    fireEvent.changeText(input, "he");
    fireEvent.changeText(input, "hel");

    expect(onImmediate).toHaveBeenCalledTimes(3);

    expect(onDebounced).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(299);
    });
    expect(onDebounced).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(onDebounced).toHaveBeenCalledTimes(1);
    expect(onDebounced).toHaveBeenLastCalledWith("hel");
  });

  it("calls throttled handler at most once per window", () => {
    const onThrottled = jest.fn();

    const { getByTestId } = render(
      <SearchBar onChangeThrottled={onThrottled} throttleMs={100} />
    );

    const input = getByTestId("search-input");

    fireEvent.changeText(input, "a");
    fireEvent.changeText(input, "ab");
    fireEvent.changeText(input, "abc");

    expect(onThrottled).toHaveBeenCalledTimes(1);

    act(() => {
      jest.advanceTimersByTime(99);
    });
    expect(onThrottled).toHaveBeenCalledTimes(1);

    act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(onThrottled).toHaveBeenCalledTimes(2);
    expect(onThrottled).toHaveBeenLastCalledWith("abc");
  });
});
