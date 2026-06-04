"use client";

import React, { useEffect } from "react";
import Header from "@/components/header/Header";
import SideBar from "@/components/dashboard/SideBar";
import Footer from "@/components/footer/Footer";
import { supabase } from "@/lib/SupabaseClient";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { Spinner } from "@heroui/react";
import { setSelectedProfile } from "@/slices/Dashboard/DashboardSlice";

export default function DashboardLayout({ children }: { children: React.ReactNode; }) {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
    const dispatch = useDispatch<AppDispatch>();
    const { selectedProfile } = useSelector((state: RootState) => state.dashboard);

    const { loading, session } = useAuthRedirect(true);

    useEffect(() => {
        // Sync profile from localStorage on mount
        const storedProfileStr = localStorage.getItem("selectedUserProfile");
        if (storedProfileStr) {
            try {
                const storedProfile = JSON.parse(storedProfileStr);
                if (storedProfile && (!selectedProfile || selectedProfile.id !== storedProfile.id)) {
                    dispatch(setSelectedProfile(storedProfile));
                }
            } catch (e) {
                console.error("Error parsing profile from localstorage", e);
            }
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event) => {
                if (event === "SIGNED_OUT") {
                    window.location.href = "/sign-in";
                }
            }
        );

        return () => {
            subscription?.unsubscribe();
        };
    }, [dispatch]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-pampas dark:bg-black">
                <Spinner size="lg" color="success" />
            </div>
        );
    }

    if (!session) return null;

    return (
        <section className="flex h-screen">
            {isSidebarOpen && (
                <section
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}
            <SideBar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
            <main className="flex-1 flex flex-col overflow-y-auto">
                <Header setIsSidebarOpen={setIsSidebarOpen} isSidebarOpen={isSidebarOpen} />
                <section className="flex-1">
                    {children}
                </section>
                <footer className="sticky bottom-0 mt-auto- z-50">
                    <Footer />
                </footer>
            </main>
        </section>
    );
}
