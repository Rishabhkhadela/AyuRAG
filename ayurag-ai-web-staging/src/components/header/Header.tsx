"use client";
import { Images } from '@/constants'
import Image from 'next/image'
import { Popover, PopoverTrigger, PopoverContent, Button, Divider, addToast } from "@heroui/react";
import ThemeToggle from '../ui/ThemeToggle';
import SettingModal from '../modals/SettingModal';
import ViewAllProfiles from '../modals/ViewAllProfiles';
import WelcomeModal from '../modals/WelcomeModal';
import { useDisclosure } from "@heroui/react";
import { use, useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store/store';
import { clearChat, fetchUserProfiles, logout, setSelectedProfile, stopLoading } from '@/slices/Dashboard/DashboardSlice';
import { formattedName } from '@/helpers/FormattedName';
import { Bell, ChevronsRight, Eye, LogOut, Plus, Settings } from 'lucide-react';
import { getInitials } from '@/helpers/GetInitials';

const Header = ({ setIsSidebarOpen, isSidebarOpen }: any) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { isOpen: isViewAllProfilesOpen, onOpen: onViewAllProfilesOpen, onOpenChange: onViewAllProfilesOpenChange, onClose: onViewAllProfilesClose } = useDisclosure();
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [isAddProfileModalOpen, setIsAddProfileModalOpen] = useState(false);
    const { sessionData, selectedProfile, userProfiles } = useSelector((state: RootState) => state.dashboard);
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    // console.log("selectedProfile", selectedProfile);

    useEffect(() => {
        if (sessionData?.user?.user_id) {
            dispatch(fetchUserProfiles(sessionData.user.user_id));
        }
    }, [sessionData?.user?.user_id, dispatch]);

    const sortedProfiles = [...userProfiles].sort((a, b) => {
        if (a.id === selectedProfile?.id) return -1;
        if (b.id === selectedProfile?.id) return 1;
        return 0;
    })

    // const nonGenericProfiles = userProfiles.filter((profile: any) => !profile.is_generic);
    const displayProfiles = sortedProfiles.slice(0, 4);

    const handleLogout = async () => {
        dispatch(logout()).then(() => {
            addToast({
                title: "Success",
                description: "Logged out successfully",
                variant: "bordered",
                color: "success",
            })
            router.push("/sign-in");
        });
    }

    const handleSwitchProfile = (profile: any) => {
        if (selectedProfile?.id === profile.id) {
            setIsPopoverOpen(false);
            return;
        }
        // 1. Save to localStorage
        localStorage.setItem("selectedUserProfile", JSON.stringify(profile));

        // 2. Clear previous chat state to avoid mixing data
        dispatch(clearChat());
        dispatch(stopLoading());
        localStorage.removeItem("activeConversationID");

        // 3. Update Redux
        dispatch(setSelectedProfile(profile));

        // 4. Close popover
        setIsPopoverOpen(false);

        // 5. Always navigate to dynamic route
        router.push(`/profile/${profile.id}`);
    }

    return (
        <header className='sticky top-0 z-50 border-b border-domino/25 dark:border-dark_border/50 bg-pampas dark:bg-dark_secondary transition-all px-6 py-3'>
            <nav className={`flex items-center  ${!isSidebarOpen ? "justify-between" : "justify-end"}`}>
                {!isSidebarOpen && (
                    <Button
                        isIconOnly
                        disableRipple
                        disableAnimation
                        className="p-0 m-0 bg-transparent shadow-none min-w-0 w-max h-max"
                        onPress={() => setIsSidebarOpen(true)}>
                        <ChevronsRight size={20} className='text-tuatara dark:text-white' />
                    </Button>
                )}
                <ul className='flex items-center gap-x-[26px]'>
                    <li><ThemeToggle /></li>
                    {/* <li>
                        <div className="relative inline-flex">
                            <Bell size={16} className="text-tuatara dark:text-white" />
                            <span className="absolute top-[1px] right-[1px] w-[6px] h-[6px] bg-coral_red rounded-full" />
                        </div>
                    </li> */}
                    <li>
                        <Popover offset={10} placement="bottom-end" isOpen={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                            <PopoverTrigger className="p-0 m-0 bg-transparent shadow-none min-w-0 w-max h-max">
                                <Button
                                    // isIconOnly
                                    // disableRipple
                                    // disableAnimation
                                    className="p-0 m-0 bg-transparent shadow-none min-w-0 rounded-none">
                                    {/* w-max h-max */}

                                    <div className="flex items-center gap-x-2">
                                        <span className="text-xs font-bold bg-[#6caf3c] text-white rounded-full w-6 h-6 flex items-center justify-center">
                                            {getInitials(selectedProfile?.name || "")}
                                        </span>

                                        <div className='flex flex-col'>
                                            <span>
                                                {formattedName(selectedProfile?.name || "")}
                                            </span>
                                            {selectedProfile?.is_UserProfile && (
                                                <span className="text-sm text-tuatara dark:text-white">
                                                    {sessionData?.user?.email}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {/* <Image src={Images.profile_pic} alt="profile" height={50} width={50} className='w-9 h-9' /> */}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className='shadow-sm p-0 rounded-3xl'>
                                <section className="bg-white dark:bg-abbey p-[15px] rounded-3xl">
                                    {displayProfiles.map((user) => {
                                        //const isActive = user.id === selectedProfile?.id;
                                        return (
                                            <Button key={user.id}
                                                className='p-0 m-0 h-max min-w-0 w-max bg-transparent shadow-none flex items-center gap-x-3 mb-3 cursor-pointer'
                                                onPress={() => handleSwitchProfile(user)}
                                                startContent={
                                                    <span className="text-xs font-bold bg-[#6caf3c] text-white rounded-full w-6 h-6 flex items-center justify-center">
                                                        {getInitials(user.name)}</span>
                                                    // <Image src={user.image ? user.image : Images.profile_pic} alt="profile" height={40} width={40} className='w-[22px] h-[22px]' />
                                                }
                                            >
                                                <p className={`font-medium text-sm text-tuatara dark:text-white shrink-0 max-w-[120px] truncate`}>{formattedName(user.name)}</p>
                                            </Button>
                                        )
                                    })}
                                    {sortedProfiles.length > 4 && (
                                        <Button
                                            disableRipple
                                            disableAnimation
                                            radius="none"
                                            onPress={() => { setIsPopoverOpen(false); onViewAllProfilesOpen() }}
                                            className="flex bg-transparent items-center gap-x-3 p-0 m-0 h-max min-w-0 w-max"
                                            startContent={<Eye size={16} className="text-jumbo dark:text-dark_border" />}
                                        >
                                            <p className='text-sm font-normal text-tuatara dark:text-white underline'>View All</p>
                                        </Button>
                                    )}
                                    <Divider className='my-3 border dark:border-dark_border/50' />
                                    <div className="flex items-center gap-x-3 p-0 m-0 h-max min-w-0 w-max cursor-pointer">
                                        <Plus size={16} className="text-jumbo dark:text-dark_border" />
                                        <Button
                                            className='p-0 m-0 h-max min-w-0 w-max bg-transparent shadow-none flex items-center cursor-pointer'
                                            onPress={() => { setIsPopoverOpen(false); setIsAddProfileModalOpen(true); }}
                                        >
                                            Add Profile
                                        </Button>
                                    </div>
                                    <Divider className='my-3 border dark:border-dark_border/50' />
                                    <ul className='flex flex-col gap-y-4'>
                                        <li>
                                            <Button
                                                disableRipple
                                                disableAnimation
                                                radius="none"
                                                className="flex bg-transparent items-center gap-x-3 p-0 m-0 h-max min-w-0 w-max"
                                                onPress={handleLogout}
                                                startContent={<LogOut size={16} className="text-coral_red" />}
                                            >
                                                <p className='text-sm font-normal text-coral_red'>Logout</p>
                                            </Button>
                                        </li>
                                        <li>
                                            <Button
                                                disableRipple
                                                disableAnimation
                                                radius="none"
                                                onPress={() => { setIsPopoverOpen(false); onOpen() }}
                                                className="flex bg-transparent items-center gap-x-3 p-0 m-0 h-max min-w-0 w-max"
                                                startContent={<Settings size={16} className="text-jumbo dark:text-dark_border" />}
                                            >
                                                <p className='text-sm font-normal text-tuatara dark:text-white'>Settings</p>
                                            </Button>
                                        </li>
                                    </ul>
                                </section>
                            </PopoverContent>
                        </Popover>
                    </li>
                </ul>
            </nav>
            <SettingModal isOpen={isOpen} onOpenChange={onOpenChange} />
            <ViewAllProfiles isOpen={isViewAllProfilesOpen} handleClose={onViewAllProfilesClose} profiles={userProfiles} />
            {isAddProfileModalOpen && (
                <WelcomeModal
                    isOpen={isAddProfileModalOpen}
                    onClose={() => setIsAddProfileModalOpen(false)}
                    isAddMode={true}
                    showCancel={true}
                    preventRedirectOnCancel={true}
                />
            )}
        </header>
    )
}

export default Header
