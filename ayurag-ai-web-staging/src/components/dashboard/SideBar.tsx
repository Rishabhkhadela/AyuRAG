'use client'
import { Divider } from '@heroui/react';
import { useEffect, useState } from 'react'
import SideBarHeader from './SideBarHeader';
import SideBarFooter from './SideBarFooter';
import ChatList from './ChatList';
import { AppDispatch, RootState } from '@/store/store';
import { useDispatch, useSelector } from 'react-redux';
import { clearChat, fetchConversations, stopLoading } from '@/slices/Dashboard/DashboardSlice';



const SideBar = ({ isSidebarOpen, setIsSidebarOpen }: any) => {

    const [searchQuery, setSearchQuery] = useState("");
    const dispatch = useDispatch<AppDispatch>();
    const { sessionData, selectedProfile } = useSelector((state: RootState) => state.dashboard);

    const handleNewChat = () => {
        dispatch(clearChat());
        dispatch(stopLoading());
        localStorage.removeItem("activeConversationID");
    }

    useEffect(() => {
        if (sessionData?.user?.user_id) {
            // Fallback to localStorage if selectedProfile is not yet synced in Redux
            let profileIdToUse = selectedProfile?.id;

            if (!profileIdToUse) {
                const storedProfileStr = localStorage.getItem("selectedUserProfile");
                if (storedProfileStr) {
                    try {
                        const storedProfile = JSON.parse(storedProfileStr);
                        profileIdToUse = storedProfile?.id;
                    } catch (e) {
                        console.error("error", e);
                    }
                }
            }

            dispatch(fetchConversations({
                userID: sessionData.user.user_id,
                profileId: profileIdToUse || null
            }));
        }
    }, [sessionData?.user?.user_id, selectedProfile?.id, dispatch]);

    return (
        <aside className={`h-screen-
        overflow-hidden py-6 fixed lg:relative 
        bg-pampas dark:bg-dark_secondary 
        border-domino/25 dark:border-[#A3A3A380] 
        flex flex-col h-full z-30
        transition-all duration-300 ease-in-out
        ${isSidebarOpen ? "max-w-[223px] border-r" : "!max-w-0 !px-0"}
    `}
        >
            <SideBarHeader setIsSidebarOpen={setIsSidebarOpen} handleNewChat={handleNewChat} />

            <article className="mb-10 px-4"><p className="border-t border-domino/25 dark:border-[#A3A3A380]"></p></article>

            <ChatList searchQuery={searchQuery} />

            <SideBarFooter searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </aside>
    )
}

export default SideBar
