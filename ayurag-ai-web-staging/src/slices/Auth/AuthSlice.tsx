"use client";

import { api } from "@/services/api";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface SignupFormData {
    name: string;
    email: string;
    gender: "male" | "female" | "other" | undefined;
    dob: string;
}

interface SigninFormData {
    email: string;
    password: string;
}

interface AuthState {
    signupFormData: SignupFormData | null;
    signinFormData: SigninFormData | null;
}

const initialState: AuthState = {
    signupFormData: null,
    signinFormData: null,
};


export const forgotPassword = createAsyncThunk(
    "auth/forgotPassword",
    async (email: any, { rejectWithValue }) => {
        try {
            const response = await api.post("/auth/forgot-password", { email });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.status_message || "Something went wrong"
            );
        }
    }
);

export const verifyOTP = createAsyncThunk(
    "auth/verifyOTP", async (payload: any, { rejectWithValue }) => {
        try {
            const response = await api.post("/auth/verify-otp", payload);
            return response.data;
        }
        catch (error: any) {
            return rejectWithValue(
                error.response?.data?.status_message || "Something went wrong"
            );
        }
    }
)

export const resetPwd = createAsyncThunk(
    "auth/resetPwd", async (payload: any, { rejectWithValue }) => {
        try {
            const response = await api.post("/auth/reset-password", payload);
            return response.data;
        }
        catch (error: any) {
            return rejectWithValue(
                error.response?.data?.status_message || "Something went wrong"
            );
        }
    }
)


export const changePwd = createAsyncThunk(
    "auth/changePwd", async (payload: any, { rejectWithValue }) => {
        try {
            const response = await api.post("/auth/change-password", payload);
            return response.data;
        }
        catch (error: any) {
            return rejectWithValue(
                error.response?.data?.status_message || "Something went wrong"
            );
        }
    }
)



const AuthSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        saveSignupFormData: (state, action) => {
            state.signupFormData = action.payload;
        },
        clearSignupFormData: (state) => {
            state.signupFormData = null;
        },
        saveSigninFormData: (state, action) => {
            state.signinFormData = action.payload;
        },
        clearSigninFormData: (state) => {
            state.signinFormData = null;
        },
    },
    extraReducers(builder) {
        builder.addCase(forgotPassword.pending, (state, action) => { });
        builder.addCase(forgotPassword.fulfilled, (state, action) => { });
        builder.addCase(forgotPassword.rejected, (state, action) => { });
        builder.addCase(verifyOTP.pending, (state, action) => { });
        builder.addCase(verifyOTP.fulfilled, (state, action) => { });
        builder.addCase(verifyOTP.rejected, (state, action) => { });
        builder.addCase(resetPwd.pending, (state, action) => { });
        builder.addCase(resetPwd.fulfilled, (state, action) => { });
        builder.addCase(resetPwd.rejected, (state, action) => { });
    },
});

export const { saveSignupFormData, clearSignupFormData, saveSigninFormData, clearSigninFormData } = AuthSlice.actions;
export default AuthSlice.reducer;
