'use client';
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import { RootState } from "@/store/store";
import DashboardHome from "@/components/dashboard/DashboardHome";

import { Suspense } from 'react';

function HomeContent() {
    const { userProfiles, selectedProfile } = useSelector((state: RootState) => state.dashboard);
    const router = useRouter();
    const searchParams = useSearchParams();
    const isAddProfileParam = searchParams.get('addProfile') === 'true';

    useEffect(() => {
        if (isAddProfileParam) return;

        let profile = selectedProfile;
        if (!profile) {
            const stored = localStorage.getItem("selectedUserProfile");
            if (stored) {
                try {
                    profile = JSON.parse(stored);
                } catch (e) {
                    console.log("e", e);
                }
            }
        }

        if (profile?.id) {
            router.replace(`/profile/${profile.id}`);
            return;
        }

        if (userProfiles.length > 0) {
            const generic = userProfiles.find((p: any) => p.is_generic);
            if (generic) {
                router.replace(`/profile/${generic.id}`);
                return;
            }
        }
    }, [selectedProfile, userProfiles, router, isAddProfileParam]);

    return <DashboardHome />;
}

export default function Home() {
    return (
        <Suspense fallback={null}>
            <HomeContent />
        </Suspense>
    );
}
