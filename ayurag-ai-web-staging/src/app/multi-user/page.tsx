'use client'
import Logo from '@/components/ui/Logo'
import { Button, Spinner } from '@heroui/react'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from '@/store/store'
import { clearChat, clearSelectedProfile, fetchUserProfiles, setSelectedProfile, stopLoading } from '@/slices/Dashboard/DashboardSlice'
import { useRouter } from 'next/navigation'
import { formattedName } from '@/helpers/FormattedName'
import { MoveRight } from 'lucide-react'
import { getInitials } from '@/helpers/GetInitials'
import { useAuthRedirect } from '@/hooks/useAuthRedirect'
import WelcomeModal from '@/components/modals/WelcomeModal'

const MultiUserPage = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { sessionData, userProfiles } = useSelector((state: RootState) => state.dashboard);
    const router = useRouter();
    const { loading, session } = useAuthRedirect(true);
    const [showWelcomeModal, setShowWelcomeModal] = useState(false);

    useEffect(() => {
        localStorage.removeItem("isAddProfileMode");

        // Prevent back navigation by pushing a state and then "going forward" if they try to go back
        window.history.pushState(null, "", window.location.href);

        const handlePopState = (event: PopStateEvent) => {
            // Force the browser forward to our multi-user page
            window.history.go(1);
        };

        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);

    useEffect(() => {
        if (sessionData?.user?.user_id) {
            dispatch(fetchUserProfiles(sessionData.user.user_id));
        }
    }, [sessionData?.user?.user_id, dispatch]);

    const handleProfileSelection = (profile: any) => {
        // 1. Save to localStorage
        localStorage.setItem("selectedUserProfile", JSON.stringify(profile));
        document.cookie = `selected_profile_id=${profile.id}; path=/; SameSite=Lax`;

        // 2. Clear previous chat state to avoid mixing data
        dispatch(clearChat());
        dispatch(stopLoading());
        localStorage.removeItem("activeConversationID");

        // 3. Update Redux
        dispatch(setSelectedProfile(profile));

        // 4. Always navigate to dynamic route
        router.push(`/profile/${profile.id}`);
    };


    const mainProfile = userProfiles.filter(
        (profile: any) => profile.is_UserProfile === true && profile.is_generic === false
    );
    // console.log("mainProfile", mainProfile);

    const subProfiles = userProfiles.filter(
        (profile: any) => profile.is_UserProfile === false && profile.is_generic === false
    );
    // console.log("subProfiles", subProfiles);


    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-pampas dark:bg-black">
                <Spinner size="lg" color="success" />
            </div>
        );
    }

    if (!loading && !session) return null;


    return (
        <>
            <section className='flex-1 flex flex-col min-h-screen items-center justify-center max-w-[350px] mx-auto'>
                <Logo
                    className="mb-[13.5px]"
                    logoClassName="w-10 h-10 2xl:w-[50px] 2xl:h-[50px]"
                    textClassName="text-2xl 2xl:text-text-[25px] font-semibold"
                />
                <h1 className='text-[30px] font-semibold text-tuatara dark:text-white mb-2'>Continue with</h1>
                <p className='text-sm font-normal text-domino dark:text-dark_border'>Choose how you want to continue</p>

                {mainProfile.map((item) => (
                    <div className='flex mt-3 w-full justify-between items-center gap-[20px]' key={item.id}>
                        <section
                            className='w-full bg-athens_gray dark:bg-dark_secondary/80 p-3 rounded-3xl flex items-center justify-between cursor-pointer'
                            onClick={() => handleProfileSelection(item)}
                        >
                            <article className='flex items-center gap-x-3'>
                                {/* <Image src={Images.profile_pic} alt="profile" height={36} width={36} className='w-[36px] h-[36px]' /> */}

                                <span className="text-xs font-bold bg-[#6caf3c] text-white rounded-full w-9 h-9 flex items-center justify-center">
                                    {getInitials(item.name)}
                                </span>
                                <figure className='flex flex-col'>
                                    <p className='font-medium text-sm text-black dark:text-white'>{formattedName(item.name)}</p>
                                    <p className='font-normal text-xs text-jumbo dark:text-dark_border/50'>{sessionData?.user?.email}</p>
                                </figure>
                            </article>
                            <MoveRight size={20} className="text-tuatara dark:text-white" />
                        </section>
                    </div>
                ))}

                <article className={`${subProfiles.length >= 4 ? "grid grid-cols-4" : "flex"} justify-center gap-3 my-[22px]`}>
                    {subProfiles.map((profile) => (
                        <div key={profile.id} className='flex items-center'>
                            <Button
                                title={profile.name}
                                disableRipple
                                className='col-span-1 bg-transparent flex flex-col items-center justify-center gap-y-[5px] rounded-none cursor-pointer h-max min-w-0'
                                onPress={() => handleProfileSelection(profile)}
                            >
                                {/* <Image src={profile.image ? profile.image : Images.profile_pic} alt="profile" height={50} width={50} className='w-[36px] h-[36px] rounded-full shrink-0 object-cover' /> */}
                                <span className="text-xs font-bold bg-[#6caf3c] text-white rounded-full w-9 h-9 flex items-center justify-center">
                                    {getInitials(profile.name)}
                                </span>
                                <p className='font-medium text-sm text-tuatara dark:text-white max-w-20 truncate ellipsis'>{formattedName(profile.name)}</p>
                            </Button>
                        </div>
                    ))}
                </article>

                <figure className='flex items-center gap-x-[15px] mb-2 w-full'>
                    <hr className='w-full border-t border-[#D1D5DC] dark:border-gray-700' />
                    <p className='text-sm font-normal text-[#6A7282] dark:text-gray-400 leading-none'>Or</p>
                    <hr className='w-full border-t border-[#D1D5DC] dark:border-gray-700' />
                </figure>

                <Button
                    variant="bordered"
                    radius='full'
                    className="min-w-[350px] shadow-sm border border-domino bg-white dark:bg-dark_border/15 dark:border-dark_border dark:text-white font-medium text-base text-tuatara transition-all duration-300 mb-2 h-max py-[5px]"
                    onPress={() => {
                        // router.push("/?add-profile=true");
                        setShowWelcomeModal(true);
                    }}
                >
                    Add New Profile
                </Button>

                <Button
                    type='submit'
                    fullWidth
                    radius='full'
                    className="min-w-[350px] shadow-sm border border-domino bg-white dark:bg-dark_border/15 dark:border-dark_border dark:text-white font-medium text-base text-tuatara transition-all duration-300 h-max py-[5px] mb-2.5"
                    onPress={() => {
                        const genericProfile = userProfiles.find((profile) => profile.is_generic);
                        if (genericProfile) {
                            handleProfileSelection(genericProfile);
                        } else {
                            dispatch(clearSelectedProfile());
                            localStorage.removeItem("selectedUserProfile");
                            router.push("/");
                        }
                    }}
                >
                    Continue with Generic
                </Button>
            </section>

            <WelcomeModal
                isOpen={showWelcomeModal}
                onClose={() => setShowWelcomeModal(false)}
                isAddMode={true}
                showCancel={false}
            />
        </>
    );
};

export default MultiUserPage;
