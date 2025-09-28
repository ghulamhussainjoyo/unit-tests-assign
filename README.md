# React Native Developer Testing Assignment

## 📌 Overview

This project is a submission for the **React Native Developer Testing Assignment**. The goal was to write **unit and component tests** for key parts of the application using **Jest** and **React Native Testing Library**, focusing on rendering, interactions, AsyncStorage, and API-driven components.

During this project, I noticed **two components were missing** in the original project:

1. **Search Component**
2. **Feedback Form Component**

I **created both components completely with the help of AI** and integrated them into the project before writing tests.

---

## 🚀 Features Tested

1. **Post List Component (Infinite Scroll)**

   - Tested initial rendering of posts.
   - Validated infinite scrolling and loading additional posts.
   - Ensured no duplicate API calls.
   - Covered loading and error states.

2. **Search Component**

   - Verified rendering and user interaction with input.
   - Tested state updates based on search queries.
   - Handled empty results and errors.

3. **Post Detail & Comments** _(⚠️ pending)_

   - Could not complete due to route params not loading correctly in the test environment.
   - Error encountered:

     ```ts
     await screen.findByText("Test Post");
     ```

4. **Feedback Form (AsyncStorage)**

   - Tested validation (e.g., star rating required).
   - Verified saving data to local storage.
   - Validated loading saved data on revisit.
   - Displayed success and error messages.

---

## 🛠️ Setup & Running Tests

1. Clone the repo:

   ```bash
   git clone https://github.com/akamfoad/hacker-native
   cd hacker-native
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run tests:

   ```bash
   npm test
   ```

---

## 📚 Learning Process

### YouTube Tutorials

Helped me **recall the basics of testing**:

- [React Native Testing Tutorial](https://youtu.be/xntMzZ5S1N0?si=LaGZqxEfOMVmC1Ym)
- [React Testing Library Overview](https://youtu.be/4rcqyXtWcEs)

### AI Assistance (ChatGPT)

- Created **Search Component** and **Feedback Form** from scratch.
- Learned to write unit tests for **input fields** and **Feedback Form**..
- Debugged **AsyncStorage** issues (components worked in runtime but failed in tests).
- Mocked **react-query** for post rendering.
- Assisted in writing tests for **infinite scroll** and avoiding duplicate API calls.

### Stack Overflow

- Used for guidance on **FlatList rendering** and **infinite scroll behavior**.

---

## 🔍 Challenges

### AsyncStorage Tests

- The feedback form loaded correctly in runtime but failed in tests until proper mocks were applied.

### Infinite Scroll

- Initially caused duplicate API calls. Resolved using StackOverflow solutions and AI assistance.

### Post Detail & Comments

- Could not finish due to **navigation/route params not being mocked properly** in the test environment.

---

## ✅ Assumptions

- The **Post Detail & Comments** test failure was caused by route params not being mocked correctly. Fixing it would require additional setup beyond the allocated time.
- The **YouTube tutorials** were only used to recall the basics of testing.
- **AI tools (ChatGPT)** were mainly used for debugging, learning, and creating missing components, not for writing the entire tests.
- Focus was on covering **core functionality** rather than optional bonus tasks (e.g., accessibility tests, coverage report).
