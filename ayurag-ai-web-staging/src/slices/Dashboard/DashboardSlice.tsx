"use client";

import { supabase } from "@/lib/SupabaseClient";
import { api } from "@/services/api";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface Profile {
    id: string
    name: string
    email?: string
    dob: string
    gender: string
    prakriti?: string | null
    is_generic?: boolean
    is_UserProfile?: boolean
}


interface DashboardState {
    isLoading: boolean,
    sessionData: {
        loading: boolean,
        session: any,
        user: any,
        error: string | null
    },
    chatAreaData: any[],
    fetchAllConversations: any[],
    saveAiResponse: any[],
    streamingReplies: Record<string, any>,
    conversationID: string,
    fetchPrakriti: any,
    selectedProfile: Profile | null,
    userProfiles: any[],
    focusPulse: number,
}

const initialState: DashboardState = {
    isLoading: false,
    sessionData: {
        loading: true,
        session: null,
        user: null,
        error: null
    },
    chatAreaData: [],
    fetchAllConversations: [],
    saveAiResponse: [],
    streamingReplies: {},
    conversationID: "",
    fetchPrakriti: null,
    selectedProfile: null,
    userProfiles: [],
    focusPulse: 0,
}

export const fetchSession = createAsyncThunk(
    "dashboard/fetchSession",
    async (_, { rejectWithValue }) => {
        try {
            // 1. Get the current session
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

            // console.log("sessionData in fetchSession", sessionData)

            if (sessionError) return rejectWithValue(sessionError.message);
            if (!sessionData.session) {
                return rejectWithValue("No active session");
            }

            // console.log("sessionData", sessionData)

            const user_id = sessionData.session.user.id;
            // console.log("user_id in thew session", user_id)

            // 2. Fetch user profile from user_profiles
            const { data: userProfileData, error: profileError } = await supabase
                .from("user_profiles")
                .select("*")
                .eq("user_id", user_id)
                .maybeSingle()

            // 3. Fetch main profile from profiles table (for dob, gender, prakriti)
            const { data: mainProfileData } = await supabase
                .from("profiles")
                .select("*")
                .eq("user_id", user_id)
                .eq("is_UserProfile", true)
                .maybeSingle();

            if (profileError) {
                return rejectWithValue(profileError.message);
            }

            return {
                session: sessionData,
                user: {
                    ...userProfileData,
                    user_id,
                    email: sessionData.session.user.email,
                    display_name:
                        userProfileData?.display_name ||
                        mainProfileData?.name ||
                        sessionData.session.user.user_metadata?.name ||
                        sessionData.session.user.user_metadata?.full_name ||
                        null,
                    dob: mainProfileData?.dob || userProfileData?.dob || null,
                    gender: mainProfileData?.gender || userProfileData?.gender || null,
                    prakriti: mainProfileData?.prakriti || userProfileData?.prakriti || null,
                    vikriti: mainProfileData?.vikriti || userProfileData?.vikriti || [],
                    conditions: mainProfileData?.conditions || userProfileData?.conditions || [],
                    profile_id: mainProfileData?.id || null,
                }
            };
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    }
);

export const fetchConversations = createAsyncThunk(
    "dashboard/fetchConversations",
    async ({ userID, profileId }: { userID: string; profileId: string | null }, { rejectWithValue }) => {

        try {
            const safeProfileId = profileId && profileId.trim() !== "" ? profileId : null;

            let query = supabase
                .from("conversations")
                .select("*")
                .eq("user_id", userID)
                .order("created_at", { ascending: false });


            if (safeProfileId) {
                query = query.eq("profile_id", safeProfileId);
            } else {
                query = query.is("profile_id", null);
            }

            const { data, error } = await query;

            if (error) throw error;
            return data ?? [];
        } catch (err: any) {
            return rejectWithValue(err.message || 'Unknown error');
        }
    }
);

export const fetchUserProfiles = createAsyncThunk(
    "dashboard/fetchUserProfiles",
    async (userID: string, { rejectWithValue }) => {
        try {
            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("user_id", userID);

            if (error) throw error;
            return data ?? [];
        } catch (err: any) {
            return rejectWithValue(err.message || 'Unknown error');
        }
    }
);

export const signInWithGoogle = createAsyncThunk(
    "dashboard/signInWithGoogle",
    async (_, { rejectWithValue }) => {
        const googleSignInUrl = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URL;
        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                    // redirectTo: `${googleSignInUrl}`,
                    // redirectTo: "http://localhost:3000/auth/callback",
                }
            });
            if (error) {
                return rejectWithValue(error.message);
            }
            return data;

        } catch (error) {
            return rejectWithValue(error)
        }
    }
)

export const logout = createAsyncThunk(
    "dashboard/logout",
    async (_, { rejectWithValue }) => {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) return rejectWithValue(error.message);
            return true;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    }
)


// export const sendQuery = createAsyncThunk(
//     "dashboard/sendQuery",
//     async (payload: any, { rejectWithValue, signal }) => {
//         // console.log("payload", payload);
//         try {
//             const response = await api.post("/query", payload
//                 //     {
//                 //     signal: signal
//                 // }
//             );
//             // console.log("response after", typeof response.data);

//             let parsedData = response.data;
//             console.log("parsedData", parsedData);


//             // if (typeof response.data === 'string') {
//             //     const jsonString = response.data.replace(/^data:\s*/, '').trim();
//             //     parsedData = JSON.parse(jsonString);
//             // }

//             const finalData = parsedData.data || parsedData;
//             console.log("finalData", finalData)
//             return finalData;

//         } catch (error: any) {
//             // if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
//             //     console.log("Request was cancelled by user");
//             //     return rejectWithValue({ cancelled: true, message: 'Request cancelled' });
//             // }
//             return rejectWithValue(error)
//         }
//     }
// )

// export const sendQuery = createAsyncThunk(
//     "dashboard/sendQuery",
//     async (payload: any, { dispatch, rejectWithValue }) => {
//         try {
//             dispatch(startAiResponse());

//             const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/query`, {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify(payload),
//             });

//             if (!response.body) throw new Error("ReadableStream not supported by browser.");

//             const reader = response.body.getReader();
//             const decoder = new TextDecoder("utf-8");
//             let buffer = "";
//             let finalData = null;

//             while (true) {
//                 const { done, value } = await reader.read();
//                 if (done) break;

//                 const chunk = decoder.decode(value, { stream: true });
//                 buffer += chunk;
//                 console.log("buffer", buffer)
//                 const lines = buffer.split("\n\n"); // Assuming chunks are separated by double newlines or similar event stream format
//                 buffer = lines.pop() || ""; // Keep the incomplete line in buffer

//                 for (const line of lines) {
//                     const trimmedLine = line.trim();
//                     if (!trimmedLine.startsWith("data: ")) continue;

//                     const jsonStr = trimmedLine.replace("data: ", "").trim();
//                     if (!jsonStr) continue;

//                     try {
//                         const parsed = JSON.parse(jsonStr);
//                         if (parsed.type === "chunk") {
//                             dispatch(updateAiResponseChunk(parsed.data));
//                         } else if (parsed.type === "final_data") {
//                             finalData = parsed.data;
//                             dispatch(updateAiResponseFinal(parsed.data));
//                         }
//                     } catch (e) {
//                         console.error("Error parsing stream chunk", e);
//                     }
//                 }
//             }

//             return finalData;
//         } catch (error: any) {
//             return rejectWithValue(error.message || error);
//         }
//     }
// )

export const sendQuery = createAsyncThunk(
    "dashboard/sendQuery",
    async (payload: any, { dispatch, rejectWithValue }) => {
        try {
            dispatch(startAiResponse({
                conversationId: payload.conversation_id,
                profileId: payload.profile_id ?? null
            }));

            const { data: sessionData } = await supabase.auth.getSession();
            const accessToken = sessionData.session?.access_token;

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/query`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.body)
                throw new Error("Streaming not supported in this browser.");

            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");

            let buffer = "";
            let finalData = null;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                buffer += chunk;

                // Split streaming messages by single newline to handle SSE correctly
                //   const messages = buffer.split("\n\n");
                const lines = buffer.split("\n");

                // Keep the last partial line in the buffer
                // buffer = messages.pop() ?? "";
                buffer = lines.pop() ?? "";

                // for (const message of messages) {
                // const line = message.trim();
                // if (!line.startsWith("data:")) continue;
                for (const line of lines) {
                    const trimmedLine = line.trim();
                    if (!trimmedLine || !trimmedLine.startsWith("data:")) continue;

                    //  const json = line.replace("data:", "").trim();
                    const json = trimmedLine.replace("data:", "").trim();
                    if (!json) continue;

                    try {
                        const parsed = JSON.parse(json);

                        switch (parsed.type) {
                            case "chunk":
                                dispatch(updateAiResponseChunk({
                                    conversationId: payload.conversation_id,
                                    data: parsed.data
                                }));
                                break;

                            case "final_data":
                                finalData = parsed.data;
                                dispatch(updateAiResponseFinal({
                                    conversationId: payload.conversation_id,
                                    data: parsed.data
                                }));

                            // Auto-update conversation title in Supabase if it's currently null
                            // if (finalData?.title) {
                            //     supabase
                            //         .from("conversations")
                            //         .update({ title: finalData.title })
                            //         .eq("id", payload.conversation_id)
                            //         .or('title.is.null,title.eq.""')
                            //         .then(({ error }) => {
                            //             if (error) console.error("Error auto-updating title:", error);
                            //         });
                            // }
                            // break;
                        }
                    } catch (err) {
                        return rejectWithValue(err);
                    }
                }
            }

            return finalData;
        } catch (err: any) {
            return rejectWithValue(err.message || "Streaming failed");
        }
    }
);


export const loadConversationMessages = createAsyncThunk(
    "dashboard/loadConversationMessages",
    async (conversationID: string, { rejectWithValue }) => {
        try {
            const { data, error } = await supabase
                .from("messages")
                .select("*")
                .eq("conversation_id", conversationID)
                .order("created_at", { ascending: true });

            if (error) {
                return rejectWithValue(error);
            }

            return { conversationID, messages: data };
        } catch (error) {
            return rejectWithValue(error)
        }
    }
)

export const determinePrakriti = createAsyncThunk(
    `dashboard/determinePrakriti`,
    async (payload: any, { rejectWithValue }) => {
        try {
            const res = await api.post("/user/prakriti/determine", payload);
            return res.data
        } catch (error) {
            return rejectWithValue(error)
        }
    }
)

export const fetchUpdatedPrakriti = createAsyncThunk(
    "dashboard/fetchUpdatedPrakriti",
    async ({ userId, profileId, isSubProfile }: { userId: string; profileId?: string; isSubProfile: boolean }, { rejectWithValue }) => {
        try {
            if (isSubProfile && profileId) {
                const { data, error } = await supabase
                    .from("profiles")
                    .select("prakriti")
                    .eq("id", profileId)
                    .single();
                if (error) throw error;
                return { prakriti: data?.prakriti, isSubProfile: true };
            } else {
                const { data, error } = await supabase
                    .from("user_profiles")
                    .select("prakriti")
                    .eq("user_id", userId)
                    .single();
                if (error) throw error;
                return { prakriti: data?.prakriti, isSubProfile: false };
            }
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    }
);

export const createSubProfile = createAsyncThunk(
    "dashboard/createSubProfile",
    async (profileData: { user_id: string; name: string; dob: string; gender: string; prakriti?: string; is_generic?: boolean; is_UserProfile?: boolean }, { rejectWithValue }) => {
        try {
            const { data, error } = await supabase
                .from("profiles")
                .insert([{ ...profileData, is_generic: false }])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    }
);

const DashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        startLoading: (state) => {   // This is used to reset the new conversation (textarea) while loading the new chat 
            state.isLoading = true;
        },
        stopLoading: (state) => {   // This is used to reset the new conversation (textarea) while loading the new chat
            state.isLoading = false;
        },
        clearChat: (state) => {
            state.chatAreaData = [];
            state.saveAiResponse = [];
            state.conversationID = "";
            // state.streamingReplies = {}; // Keep background streams running
            state.focusPulse += 1;
        },
        clearChatOnDelete: (state) => {
            state.chatAreaData = [];
            state.saveAiResponse = [];
            state.conversationID = "";
            state.streamingReplies = {};
            state.focusPulse += 1;
        },
        sendUserMessage: (state, action) => {
            state.chatAreaData.push(action.payload);
        },
        saveConversationId: (state, action) => {
            state.conversationID = action.payload;
        },
        startAiResponse: (state, action) => {
            const newMsg = {
                id: Date.now() + Math.random(),
                created_at: new Date().toISOString(),
                role: "assistant",
                answer: "",
                agent_state: null,
                detected_language: "en",
                dynamic_questions: [],
                needs_followup: false,
                sources: [],
                title: "",
                disableAnimation: false,
                finished: false
            };


            const conversationId = action.payload.conversationId;

            // 1. Update Background Store
            state.streamingReplies[conversationId] = newMsg;

            // 2. Update Foreground View (IF active)
            if (state.conversationID === conversationId) {
                state.saveAiResponse.push(newMsg);
            }
        },
        updateAiResponseChunk: (state, action) => {
            const { conversationId, data } = action.payload;

            // 1. Update Background Store
            if (state.streamingReplies[conversationId]) {
                state.streamingReplies[conversationId].answer += data;
            }

            // 2. Update Foreground View (IF active)
            if (state.conversationID === conversationId) {
                const lastMsg = state.saveAiResponse[state.saveAiResponse.length - 1];
                if (lastMsg) {
                    lastMsg.answer += data;
                }
            }
        },
        updateAiResponseFinal: (state, action) => {
            const { conversationId, data } = action.payload;

            // 1. Update Background Store
            if (state.streamingReplies[conversationId]) {
                Object.assign(state.streamingReplies[conversationId], {
                    answer: data.answer,
                    agent_state: data.agent_state,
                    detected_language: data.detected_language,
                    dynamic_questions: data.dynamic_questions,
                    needs_followup: data.needs_followup,
                    sources: data.sources,
                    title: data.title,
                    finished: true,
                });
                // Optional: Clean up background store if you want, or leave it until reload/switch
                // delete state.streamingReplies[conversationId]; 
            }

            // 2. Update Foreground View (IF active)
            if (state.conversationID === conversationId) {
                const lastMsg = state.saveAiResponse[state.saveAiResponse.length - 1];
                if (lastMsg) {
                    Object.assign(lastMsg, {
                        answer: data.answer,
                        agent_state: data.agent_state,
                        detected_language: data.detected_language,
                        dynamic_questions: data.dynamic_questions,
                        needs_followup: data.needs_followup,
                        sources: data.sources,
                        title: data.title,
                        finished: true,
                    });


                    //Below is the new code that i have written in case of the AI message appearance issue
                    // Promote to history
                    state.chatAreaData.push({ ...lastMsg });
                    // Clear the foreground streaming buffer since it's now in history
                    state.saveAiResponse = [];
                }
            }

        },
        setSelectedProfile: (state, action) => {
            const newProfile = action.payload; // Profile | null

            // Only clear chat if the profile ID actually changed
            if (state.selectedProfile?.id !== newProfile?.id) {
                state.chatAreaData = [];
                state.saveAiResponse = [];
                state.conversationID = "";
                state.streamingReplies = {};
            }

            //below code checks the profile id with the the selected profile id to check the data does not get mixed with another profile.
            // state.streamingReplies = {}; 
            // state.fetchAllConversations = [];
            state.selectedProfile = newProfile;
            if (action.payload) {
                localStorage.setItem("selectedUserProfile", JSON.stringify(action.payload));
            } else {
                localStorage.removeItem("selectedUserProfile");
            }
        },
        clearSelectedProfile: (state) => {
            state.selectedProfile = null;
            state.chatAreaData = [];
            state.saveAiResponse = [];
            state.conversationID = "";
        },
    },
    extraReducers(builder) {
        builder.addCase(fetchSession.pending, (state) => {
            state.sessionData.loading = true;
        })
        builder.addCase(fetchSession.fulfilled, (state, action) => {
            state.sessionData = {
                session: action.payload?.session || null,
                user: action.payload?.user || null,
                loading: false,
                error: null
            };
        })
        builder.addCase(fetchSession.rejected, (state, action) => {
            state.sessionData = {
                session: null,
                user: null,
                loading: false,
                error: action.payload as string || "Session fetch failed"
            };
        });
        builder.addCase(logout.fulfilled, (state) => {
            state.sessionData.session = null;
            state.sessionData.user = null;
            // state.sessionData.loading = true;
            state.chatAreaData = [];
            state.conversationID = "";
            state.saveAiResponse = [];
            state.selectedProfile = null;
            state.userProfiles = [];
            localStorage.removeItem("activeConversationID");
            localStorage.removeItem("selectedUserProfile");
        })
        builder.addCase(fetchConversations.fulfilled, (state, action) => {
            //below code checks the profile id with the the selected profile id to check the data does not get mixed with another profile.
            const requestedProfileId = action.meta.arg.profileId;
            const currentProfileId = state.selectedProfile?.id || null;
            if (requestedProfileId === currentProfileId) {
                state.fetchAllConversations = action.payload || [];
            }
        })
        // builder.addCase(sendQuery.fulfilled, (state, action) => {
        //     // Already handled via streaming actions
        //      if (action.payload) {
        //         state.saveAiResponse.push({
        //             id: Date.now() + 1,
        //             role: "assistant",
        //             answer: action.payload.answer,
        //             agent_state: action.payload.agent_state,
        //             detected_language: action.payload.detected_language,
        //             dynamic_questions: action.payload.dynamic_questions,
        //             needs_followup: action.payload.needs_followup,
        //             sources: action.payload.sources,
        //             title: action.payload.title,
        //         })
        //     }
        // })
        builder.addCase(loadConversationMessages.pending, (state, action) => {
            // state.isLoading = true;
            // Optimistically set the ID immediately so handleSendMessage doesn't create a new chat
            state.conversationID = action.meta.arg;
            // Clear current chat area so we don't see "ghost" messages from previous chat
            state.chatAreaData = [];
            state.saveAiResponse = [];
        })
        builder.addCase(loadConversationMessages.fulfilled, (state, action) => {
            state.chatAreaData = action.payload.messages;
            state.conversationID = action.payload.conversationID;

            // Check for persistent streaming message
            const activeStream = state.streamingReplies[action.payload.conversationID];
            if (activeStream) {
                // Check if this message is already in the loaded DB messages to avoid duplication
                const lastDbMessage = state.chatAreaData[state.chatAreaData.length - 1];

                // Aggressive duplication check:
                // 1. If stream is finished AND we have a last message from assistant, assume it's the same.
                // 2. Or if content matches (subset check).
                const isDuplicate = lastDbMessage &&
                    lastDbMessage.role === 'assistant' &&
                    (
                        activeStream.finished || // If stream considers itself done, and we have an assistant msg, rely on DB.
                        lastDbMessage.answer === activeStream.answer ||
                        lastDbMessage.answer.includes(activeStream.answer.trim()) ||
                        activeStream.answer.includes(lastDbMessage.answer.trim())
                        // (lastDbMessage.answer && activeStream.answer && lastDbMessage.answer.includes(activeStream.answer.trim())) ||
                        // (activeStream.answer && lastDbMessage.answer && activeStream.answer.includes(lastDbMessage.answer.trim()))
                    );

                if (!isDuplicate) {
                    state.saveAiResponse = [{
                        ...activeStream,
                        skipInitialAnimation: true,
                        disableAnimation: activeStream.finished || false
                    }];
                    //state.saveAiResponse = [{ ...activeStream }];
                    // state.saveAiResponse = [{ ...activeStream, skipInitialAnimation: true }];
                } else {
                    state.saveAiResponse = [];
                }
            } else {
                state.saveAiResponse = []; // Clear if no active stream
            }
        })
        builder.addCase(determinePrakriti.fulfilled, (state, action) => {
            state.fetchPrakriti = action.payload.data;
            const prakriti = action.payload.data.prakriti;

            // 1. Update selectedProfile
            if (state.selectedProfile) {
                state.selectedProfile.prakriti = prakriti;
                // Sync with localStorage to prevent stale data on refresh
                localStorage.setItem("selectedUserProfile", JSON.stringify(state.selectedProfile));
            } else if (state.sessionData.user) {
                state.sessionData.user.prakriti = prakriti;
            }

            // 2. Update userProfiles list to prevent stale data on switch
            const profileId = action.meta.arg.profile_id;
            if (profileId) {
                const profileIndex = state.userProfiles.findIndex(p => p.id === profileId);
                if (profileIndex !== -1) {
                    state.userProfiles[profileIndex] = {
                        ...state.userProfiles[profileIndex],
                        prakriti: prakriti
                    };
                }
            }
        })
        // builder.addCase(fetchUpdatedPrakriti.fulfilled, (state, action) => {
        //     console.log("action.payload", action.payload);
        //     const { prakriti, isSubProfile } = action.payload;
        //     state.fetchPrakriti = { prakriti };
        //     console.log("state.fetchPrakriti", state.fetchPrakriti);

        //     // 1. Update selectedProfile (always update if it exists)
        //     if (state.selectedProfile) {
        //         state.selectedProfile.prakriti = prakriti;
        //     }

        //     // 2. Also update sessionData.user for main user profile
        //     if (!isSubProfile && state.sessionData.user) {
        //         state.sessionData.user.prakriti = prakriti;
        //     }

        //     // 2. Update userProfiles list
        //     const profileId = action.meta.arg.profileId;
        //     if (profileId) {
        //         const profileIndex = state.userProfiles.findIndex(p => p.id === profileId);
        //         if (profileIndex !== -1) {
        //             state.userProfiles[profileIndex] = {
        //                 ...state.userProfiles[profileIndex],
        //                 prakriti: prakriti
        //             };
        //         }
        //     }
        // })

        builder.addCase(fetchUpdatedPrakriti.fulfilled, (state, action) => {
            const { prakriti, isSubProfile } = action.payload;
            const requestedProfileId = action.meta.arg.profileId;
            const requestedUserId = action.meta.arg.userId;
            state.fetchPrakriti = { prakriti };
            // 1. Update selectedProfile ONLY if it matches the requested profile
            if (state.selectedProfile) {
                // If we are fetching a sub-profile, check if IDs match
                // If we are fetching main user (!isSubProfile), check if selectedProfile is the main user
                const isMatchingProfile = isSubProfile
                    ? state.selectedProfile.id === requestedProfileId
                    : (state.selectedProfile.id === requestedUserId || state.selectedProfile.is_UserProfile);

                if (isMatchingProfile) {
                    state.selectedProfile.prakriti = prakriti;
                    // Sync with localStorage
                    localStorage.setItem("selectedUserProfile", JSON.stringify(state.selectedProfile));
                }
            }
            // 2. Also update sessionData.user for main user profile
            if (!isSubProfile && state.sessionData.user && state.sessionData.user.user_id === requestedUserId) {
                state.sessionData.user.prakriti = prakriti;
            }
            // 3. Update userProfiles list
            if (requestedProfileId) {
                const profileIndex = state.userProfiles.findIndex(p => p.id === requestedProfileId);
                if (profileIndex !== -1) {
                    state.userProfiles[profileIndex] = {
                        ...state.userProfiles[profileIndex],
                        prakriti: prakriti
                    };
                }
            }
        })

        builder.addCase(fetchUserProfiles.fulfilled, (state, action) => {
            state.userProfiles = action.payload || [];
        })
        builder.addCase(createSubProfile.fulfilled, (state, action) => {
            if (action.payload) {
                state.userProfiles.push(action.payload);
            }
        })
        builder.addCase(deleteProfile.fulfilled, (state, action) => {
            const deletedId = action.meta.arg.id;
            // 1. Remove from userProfiles
            state.userProfiles = state.userProfiles.filter(profile => profile.id !== deletedId);

            // 2. If the deleted profile was selected, clear it
            if (state.selectedProfile?.id === deletedId) {
                state.selectedProfile = null;
                state.chatAreaData = [];
                state.saveAiResponse = [];
                state.conversationID = "";
                state.fetchAllConversations = [];
                localStorage.removeItem("selectedUserProfile");
                localStorage.removeItem("activeConversationID");
            }
        })
    }
})

/**export const deleteProfile = createAsyncThunk(
    "dashboard/deleteProfile",
    async ({ id, is_UserProfile, userId }: { id: string; is_UserProfile: boolean; userId: string }, { rejectWithValue, dispatch }) => {
        // console.log("is_UserProfile", is_UserProfile)
        try {
            if (is_UserProfile) {
                // Manual Cascade: Delete all sub-profiles first
                const { error: profilesError } = await supabase
                    .from("profiles")
                    .delete()
                    .eq("user_id", userId);

                if (profilesError) throw profilesError;

                // Then delete the main user profile
                // const { error: userProfileError } = await supabase
                //     .from("user_profiles")
                //     .delete()
                //     .eq("user_id", userId);
                const { error: userProfileError } = await supabase.auth.admin.deleteUser(userId);
                console.log("userProfileError", userProfileError)

                if (userProfileError) throw userProfileError;

                // Trigger logout
                await dispatch(logout());

            } else {
                // Sub-profile deletion
                const { error } = await supabase
                    .from("profiles")
                    .delete()
                    .eq("id", id)
                    .eq("user_id", userId);

                if (error) throw error;
            }

            return id;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    }
);*/


export const deleteProfile = createAsyncThunk(
    "dashboard/deleteProfile",
    async ({ id, is_UserProfile, userId }: { id: string; is_UserProfile: boolean; userId: string }, { rejectWithValue, dispatch }) => {
        // console.log("is_UserProfile", is_UserProfile)
        try {
            if (is_UserProfile) {
                // 1. Check if ANY non-generic sub-profiles exist
                const { data: subProfiles, error: checkError } = await supabase
                    .from("profiles")
                    .select("id, is_generic")
                    .eq("user_id", userId);

                if (checkError) throw checkError;

                const hasNonGenericSubProfiles = subProfiles?.some(p => p.id !== id && !p.is_generic);

                if (hasNonGenericSubProfiles) {
                    return rejectWithValue("You cannot delete the main user profile until its sub-profiles are deleted.");
                }

                // console.log("Permitting deletion of main profile and its generic sub-profiles if found");

                // 2. Manual Cascade: Delete remaining profiles (Generic or others if somehow they bypassed the check)
                // This ensures the "Generic" profile is removed before the auth user.
                const { error: cascadeError } = await supabase
                    .from("profiles")
                    .delete()
                    .eq("user_id", userId);

                if (cascadeError) throw cascadeError;

                // 3. Delete the auth user via secure API route
                const response = await fetch('/api/delete-user', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ userId }),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to delete user account');
                }

                // Trigger logout
                await dispatch(logout());

            } else {
                // Sub-profile deletion flow (UNCHANGED)
                const { error } = await supabase
                    .from("profiles")
                    .delete()
                    .eq("id", id)
                    .eq("user_id", userId);

                if (error) throw error;
            }

            return id;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    }
);



export const { startLoading, stopLoading, setSelectedProfile, clearSelectedProfile, clearChat, clearChatOnDelete, sendUserMessage, saveConversationId, startAiResponse, updateAiResponseChunk, updateAiResponseFinal } = DashboardSlice.actions;
export default DashboardSlice.reducer;
