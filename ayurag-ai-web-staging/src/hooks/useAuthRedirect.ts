import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AppDispatch, RootState } from '@/store/store';
import { fetchSession } from '@/slices/Dashboard/DashboardSlice';
import { useDispatch, useSelector } from 'react-redux';

export const useAuthRedirect = (protect: boolean = true) => {
    const router = useRouter();
    const pathname = usePathname();
    const dispatch = useDispatch<AppDispatch>();
    const { sessionData } = useSelector((state: RootState) => state.dashboard);
    const { session, loading } = sessionData;
    // console.log("session in auth user", session);

    useEffect(() => {
        if (!session) {
            dispatch(fetchSession());
        }
    }, [dispatch, session]);

    useEffect(() => {
        if (!sessionData.loading) {
            const { session, user } = sessionData;
            const provider = session?.session?.user?.app_metadata?.provider;

            const isGoogleUser = provider === 'google';
            const isMissingData = !user?.dob || !user?.gender;

            if (protect) {
                if (!sessionData.session) {
                    router.replace('/sign-in');
                } else if (isGoogleUser && isMissingData && pathname !== '/onboarding') {
                    // Shield protected pages if Google data is missing
                    router.replace('/onboarding');
                } else if (pathname === '/onboarding' && (!isGoogleUser || !isMissingData)) {
                    // Boot non-Google or complete users from onboarding
                    router.replace('/multi-user');
                }
            } else {
                // Public pages (like sign-in)
                if (sessionData.session) {
                    if (isGoogleUser && isMissingData) {
                        if (pathname !== '/onboarding') {
                            router.replace('/onboarding');
                        }
                    } else if (pathname !== '/multi-user' && pathname !== '/onboarding') {
                        // Avoid redirecting if already on multi-user or if we just landed on onboarding
                        router.replace('/multi-user');
                    }
                }
            }
        }
    }, [sessionData.loading, sessionData.session, sessionData.user, protect, router, pathname]);
    return { loading, session };
};

