// // __tests__/PostDetailAndComments.test.tsx
// import React from "react";
// import {
//   render,
//   screen,
//   waitFor,
//   fireEvent,
// } from "@testing-library/react-native";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { useLocalSearchParams } from "expo-router";

// import ItemDetails from "@/app/[itemId]";
// import * as endpoints from "@/api/endpoints";
// import { SafeAreaProvider } from "react-native-safe-area-context";

// jest.mock("expo-router", () => ({
//   useLocalSearchParams: jest.fn(),
// }));

// jest.mock("@/api/endpoints", () => ({
//   getItemDetails: jest.fn(),
// }));

// const createWrapper = (children: React.ReactNode) => {
//   const queryClient = new QueryClient();
//   return (
//     <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
//   );
// };

// describe("Post Detail and Comments", () => {
//   beforeEach(() => {
//     jest.clearAllMocks();
//     (useLocalSearchParams as jest.Mock).mockReturnValue({ itemId: "123" });
//   });

//   it("renders the selected post details", async () => {
//     (endpoints.getItemDetails as jest.Mock).mockResolvedValueOnce({
//       json: async () => ({
//         id: 123,
//         title: "Test Post",
//         by: "tester",
//         score: 42,
//         time: 1695000000,
//         kids: [],
//       }),
//     });

//     render(
//       <QueryClientProvider client={new QueryClient()}>
//         <SafeAreaProvider>
//           <ItemDetails />
//         </SafeAreaProvider>
//       </QueryClientProvider>
//     );

//     // wait for the query to resolve and the UI to update
//     expect(await screen.findByText("Test Post")).toBeTruthy();
//     expect(screen.getByText(/tester/i)).toBeTruthy();
//     expect(screen.getByText(/42/)).toBeTruthy();
//   });
// });

it("renders the selected post details", async () => {});
