"use client";

import { configureStore } from '@reduxjs/toolkit';
import DashboardSlice from "@/slices/Dashboard/DashboardSlice";
import AuthSlice from "@/slices/Auth/AuthSlice";

export const store = configureStore({
    reducer: {
        dashboard: DashboardSlice,
        auth: AuthSlice,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;