import { useMemo, useState } from "react";
import { FlatList, ListRenderItem, View, StyleSheet } from "react-native";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { Post } from "@/components/posts/Post";
import { Spinner } from "@/components/Spinner";
import { SearchBar } from "@/components/SearchBar";

import type { Item } from "@/shared/types";
import { getItemDetails } from "@/api/endpoints";
import { ITEMS_PER_PAGE } from "@/constants/pagination";
import {
  type StoryType,
  MAP_STORY_TYPE_TO_STORY_ENDPOINTS,
} from "@/constants/stories";
import { searchPosts } from "@/lib/search";

const renderItem: ListRenderItem<Item> = ({ item }) => {
  return (
    <View style={{ padding: 22 }} testID={`post-${item.id}`}>
      <Post {...item}  />
    </View>
  );
};

const ItemSeparatorComponent = () => (
  <View style={{ height: 1, backgroundColor: "#e2e8f0" }}></View>
);

export const Posts = ({ storyType }: { storyType: StoryType }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  const storyListQuery = useQuery({
    queryKey: ["storyIds", storyType],
    queryFn: async () => {
      const getItemIds = MAP_STORY_TYPE_TO_STORY_ENDPOINTS[storyType];
      const res = await getItemIds();
      const topStories = await res.json();
      return topStories;
    },
  });

  const { data, hasNextPage, fetchNextPage, isLoading, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["storyDetails", storyType],
      queryFn: async ({ pageParam = 0 }) => {
        if (!storyListQuery.data) return [];

        const pageIds = storyListQuery.data.slice(
          pageParam,
          pageParam + ITEMS_PER_PAGE
        );
        const detailsResponses = await Promise.all(
          pageIds.map((id) => getItemDetails(id))
        );
        const posts = await Promise.all(
          detailsResponses.map((res) => res.json())
        );
        return posts;
      },
      getNextPageParam: (lastPage, allPages) => {
        if (!storyListQuery.data) return undefined;

        const nextPage = allPages.length * ITEMS_PER_PAGE;
        return nextPage < storyListQuery.data.length ? nextPage : undefined;
      },
      enabled: !!storyListQuery.data,
      initialPageParam: 0,
    });

  const posts = useMemo(() => {
    function filterHoc(posts: Item) {
      const { dead, deleted } = posts;
      if (dead !== true || deleted !== true) return true;
      return false;
    }
    const allPosts = data?.pages.flat().filter(filterHoc) || [];
    // Apply search filter if search term exists
    return searchPosts(allPosts, debouncedSearchTerm);
  }, [data, debouncedSearchTerm]);

  return (
    <View style={styles.container}>
      <SearchBar
        debounceMs={300}
        throttleMs={100}
        value={searchTerm}
        placeholder="Search posts..."
        onChangeImmediate={setSearchTerm}
        onChangeDebounced={setDebouncedSearchTerm}
        onChangeThrottled={(t) => console.log("Throttled search:", t)}
      />

      <FlatList
        data={posts}
        testID="posts-list"
        indicatorStyle="black"
        renderItem={renderItem}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{ flexGrow: 1 }}
        keyExtractor={(item) => item.id.toString()}
        onEndReached={() => {
          if (hasNextPage) fetchNextPage();
        }}
        ListFooterComponent={() => {
          if (isLoading) {
            return (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  marginVertical: 15,
                }}
              >
                <Spinner variant="dark" />
              </View>
            );
          } else if (isFetchingNextPage) {
            return (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  marginVertical: 15,
                }}
              >
                <Spinner variant="dark" />
              </View>
            );
          }
          return null;
        }}
        ItemSeparatorComponent={ItemSeparatorComponent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,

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
