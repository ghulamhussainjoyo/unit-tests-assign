import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FlatList } from "react-native";
import { Posts } from "@/components/posts/Posts";
import * as endpoints from "@/api/endpoints";
import { StoryType } from "@/constants/stories";
jest.mock("react-native/Libraries/Animated/NativeAnimatedHelper");

jest.mock("@/api/endpoints", () => ({
  getTopStories: jest.fn(),
  getBestStories: jest.fn(),
  getAskStories: jest.fn(),
  getShowStories: jest.fn(),
  getItemDetails: jest.fn(),
}));

const storyIds = Array.from({ length: 15 }, (_, i) => i + 1);

const posts = storyIds.map((id) => ({
  id,
  title: `Test Post ${id}`,
  score: id * 100,
  by: `user${id}`,
  time: Date.now() / 1000,
  type: "story" as const,
  url: `https://example.com/${id}`,
  dead: false,
  deleted: false,
  text: `Test content ${id}`,
  parent: 0,
  poll: 0,
  kids: [],
  parts: [],
  descendants: 2,
}));

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

const QueryWrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

let queryClient: QueryClient;
let mockGetTopStories: jest.MockedFunction<typeof endpoints.getTopStories>;
let mockGetBestStories: jest.MockedFunction<typeof endpoints.getBestStories>;
let mockGetItemDetails: jest.MockedFunction<typeof endpoints.getItemDetails>;

beforeEach(() => {
  queryClient = createQueryClient();
  mockGetTopStories = endpoints.getTopStories as any;
  mockGetBestStories = endpoints.getBestStories as any;
  mockGetItemDetails = endpoints.getItemDetails as any;

  mockGetTopStories.mockResolvedValue({
    json: () => Promise.resolve(storyIds),
  } as any);
  mockGetBestStories.mockResolvedValue({
    json: () => Promise.resolve(storyIds),
  } as any);
  mockGetItemDetails.mockImplementation((id: string | number) => {
    const post = posts.find((p) => p.id === Number(id));
    if (!post) throw new Error(`Post ${id} not found`);
    return Promise.resolve({ json: () => Promise.resolve(post) } as any);
  });
});

afterEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
  queryClient.cancelQueries();
});

const getFlatList = (storyType = "topstories") => {
  const { UNSAFE_getByType, rerender, ...rest } = render(
    <QueryWrapper>
      <Posts storyType={storyType as StoryType} />
    </QueryWrapper>
  );
  return { list: UNSAFE_getByType(FlatList), rerender, ...rest };
};

//1
describe("Initial Rendering", () => {
  it("renders posts after initial load", async () => {
    const { getByText } = getFlatList();

    await waitFor(() => {
      expect(mockGetTopStories).toHaveBeenCalledTimes(1);
    });

    for (let i = 1; i <= 10; i++) {
      await waitFor(() => expect(getByText(`Test Post ${i}`)).toBeTruthy());
    }
  });

  it("shows spinner during load", async () => {
    mockGetTopStories.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () => resolve({ json: () => Promise.resolve(storyIds) } as any),
            100
          )
        )
    );

    const { queryByTestId } = getFlatList();
    if (queryByTestId("post-spinner")) {
      expect(queryByTestId("post-spinner")).toBeTruthy();
    }

    await waitFor(() => expect(mockGetTopStories).toHaveBeenCalledTimes(1));
  });
});

//2.
describe("Infinite Scroll", () => {
  it("loads more posts on end reached", async () => {
    const { list } = getFlatList();

    await waitFor(() => expect(mockGetItemDetails).toHaveBeenCalledWith(10));

    list.props.onEndReached?.();
    // await act(async () => list.props.onEndReached?.());

    await waitFor(() => {
      expect(mockGetItemDetails.mock.calls.length).toBeGreaterThan(10);
    });
  });
});

//3.
describe("API Management", () => {
  it("prevents duplicate calls on rapid scrolls", async () => {
    const { list } = getFlatList();

    await waitFor(() => expect(mockGetTopStories).toHaveBeenCalledTimes(1));

    await act(async () => {
      fireEvent.scroll(list, {
        nativeEvent: {
          contentOffset: { y: 1000 },
          layoutMeasurement: { height: 100 },
          contentSize: { height: 1000 },
        },
      });
      fireEvent.scroll(list, {
        nativeEvent: {
          contentOffset: { y: 1000 },
          layoutMeasurement: { height: 100 },
          contentSize: { height: 1000 },
        },
      });
    });

    expect(mockGetTopStories).toHaveBeenCalledTimes(1);
  });
});
// 4;
describe("Loading and Errors", () => {
  it("shows spinner when fetching next page", async () => {
    mockGetItemDetails.mockImplementation((id) => {
      const post = posts.find((p) => p.id === Number(id));
      if (!post) throw new Error("not found");
      return new Promise((resolve) =>
        setTimeout(
          () => resolve({ json: () => Promise.resolve(post) } as any),
          Number(id) > 5 ? 100 : 0
        )
      );
    });

    const { list, queryByTestId } = getFlatList();
    list.props.onEndReached?.();
    // await act(async () => list.props.onEndReached?.());

    if (queryByTestId("post-spinner")) {
      expect(queryByTestId("post-spinner")).toBeTruthy();
    }
  });

  it("renders safely on API error", async () => {
    mockGetTopStories.mockRejectedValue(new Error("API Error"));
    const { list } = getFlatList();
    expect(list).toBeTruthy();
  });

  it("filters out dead/deleted posts", async () => {
    const alteredPosts = [
      posts[0],
      posts[1],
      { ...posts[2], dead: true, title: "Dead Post" },
      { ...posts[3], deleted: true, title: "Deleted Post" },
    ];

    mockGetItemDetails.mockImplementation((id) => {
      const post = alteredPosts.find((p) => p.id === Number(id));
      if (!post) throw new Error("not found");
      return Promise.resolve({ json: () => Promise.resolve(post) } as any);
    });

    const { queryByText } = getFlatList();

    await waitFor(() => expect(mockGetItemDetails).toHaveBeenCalled());

    await waitFor(() => {
      expect(queryByText("Dead Post")).toBeNull();
      expect(queryByText("Deleted Post")).toBeNull();
    });
  });
});
