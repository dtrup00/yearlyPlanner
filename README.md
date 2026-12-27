# Yearly

Live website: https://dtrup00.github.io/yearlyPlanner/

Yearly is a desktop-first personal planner. It keeps the following information in one place:

- A 12-month calendar and events
- Annual goals and progress
- Daily habits and streaks
- Expenses and manual investment values
- Meals, food habits, water intake, and weight trends

## Run the app

```sh
npm install
npm run dev
```

Open the local URL shown by Vite.

## Check the app

```sh
npm test
npm run build
```

## Your data

The app stores data in this browser with `localStorage`. It does not send personal data to a server. Use **Preferences & data** to export or import a JSON backup.

The first visit includes sample data. Use **Preferences & data → Clear all data** to start with an empty planner.

Investment values and nutrition values are manual. The app does not connect to financial or nutrition services.

## Main tools

- React and TypeScript
- Vite
- Vitest and Testing Library
- Lucide icons
