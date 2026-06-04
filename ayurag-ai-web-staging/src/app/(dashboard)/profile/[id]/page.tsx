"use client";
import DashboardHome from "@/components/dashboard/DashboardHome";
import { Suspense } from 'react';

export default function ProfilePage() {

    return (
        <Suspense fallback={null}>
            <DashboardHome />
        </Suspense>
    );
}
