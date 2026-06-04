'use client';

import SignInSwiper from '@/components/sign-in/SignInSwiper';
import Logo from '@/components/ui/Logo';
import OnBoarding from '@/components/onboarding/OnBoarding';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';

import { Spinner } from '@heroui/react';
import { Suspense } from 'react';

const OnboardingContent = () => {
    const { loading } = useAuthRedirect(true);
    const user = useSelector((state: RootState) => state.dashboard.sessionData.user);

    // Provide a loader until user data (especially display_name) is ready
    if (loading || !user) {
        return (
            <div className="flex items-center justify-center h-screen bg-pampas dark:bg-black">
                <Spinner size="lg" color="success" />
            </div>
        );
    }

    // Fallback logic for name
    const userName = user?.display_name;

    return (
        <main className="xl:container mx-auto px-4 md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-x-10 xl:gap-x-20 min-h-screen items-center">
            <section className="lg:col-span-4 min-h-screen flex flex-col">

                {/* TOP — LOGO */}
                <div className="pt-5 2xl:pt-[50px]">
                    <Logo
                        className=""
                        logoClassName="w-10 h-10 2xl:w-[50px] 2xl:h-[50px]"
                        textClassName="text-2xl 2xl:text-text-[25px] font-semibold"
                    />
                </div>

                <div className="flex-1 flex flex-col justify-center">
                    <figure className="space-y-2 2xl:space-y-4 mb-4 2xl:mb-8">
                        <h1 className="text-3xl 2xl:text-[30px] font-semibold text-tuatara dark:text-gray-100 leading-tight">
                            {userName && `Hello ${userName}!`}
                        </h1>
                        <p className="text-sm font-normal text-domino dark:text-dark_border leading-none">
                            Please fill in the details to get accurate result.
                        </p>
                    </figure>

                    <OnBoarding />
                </div>
            </section>
            <section className="col-span-8 h-screen overflow-hidden py-5 2xl:py-[50px]">
                <SignInSwiper />
            </section>
        </main>
    )
}

const Page = () => {
    return (
        <Suspense fallback={null}>
            <OnboardingContent />
        </Suspense>
    )
}

export default Page;
