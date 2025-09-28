import React, { useCallback, useMemo, useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Search } from "lucide-react-native";

import { debounce as debounceFn } from "@/lib/debounce";
import { throttle as throttleFn } from "@/lib/throttle";

type Props = {
  value?: string;
  placeholder?: string;
  onChangeImmediate?: (text: string) => void;
  onChangeDebounced?: (text: string) => void;
  onChangeThrottled?: (text: string) => void;
  debounceMs?: number;
  throttleMs?: number;
};

export const SearchBar: React.FC<Props> = ({
  value,
  placeholder = "Search...",
  onChangeImmediate,
  onChangeDebounced,
  onChangeThrottled,
  debounceMs = 300,
  throttleMs = 100,
}) => {
  const [text, setText] = useState(value ?? "");

  const debounced = useMemo(() => {
    if (!onChangeDebounced) return undefined;
    return debounceFn(onChangeDebounced, debounceMs);
  }, [onChangeDebounced, debounceMs]);

  const throttled = useMemo(() => {
    if (!onChangeThrottled) return undefined;
    return throttleFn(onChangeThrottled, throttleMs);
  }, [onChangeThrottled, throttleMs]);

  const handleChange = useCallback(
    (value: string) => {
      setText(value);
      onChangeImmediate?.(value);
      debounced?.(value);
      throttled?.(value);
    },
    [onChangeImmediate, debounced, throttled]
  );

  return (
    <View style={styles.searchInputContainer}>
      <Search size={20} color="#666" style={styles.searchIcon} />
      <TextInput
        value={text}
        autoCapitalize="none"
        autoCorrect={false}
        testID="search-input"
        placeholder={placeholder}
        style={styles.searchInput}
        placeholderTextColor="#999"
        onChangeText={handleChange}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    // backgroundColor: "#f8f9fa",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingVertical: 0,
  },
});
