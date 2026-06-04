import { useEffect, useRef, useState, useMemo } from "react";
import { Popover, PopoverTrigger, PopoverContent, Button, Divider, Input } from "@heroui/react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchConversations, loadConversationMessages, stopLoading } from "@/slices/Dashboard/DashboardSlice";
import { DeleteConversationModal } from "../modals/DeleteConversationModal";
import { supabase } from "@/lib/SupabaseClient";
import { Copy, EllipsisVertical, Pencil, Trash2, Upload } from "lucide-react";

const ChatList = ({ searchQuery }: { searchQuery: string }) => {
    const dispatch = useDispatch<AppDispatch>();
    const { fetchAllConversations, conversationID, selectedProfile } = useSelector((state: RootState) => state.dashboard);

    const [openPopoverId, setOpenPopoverId] = useState<string | null>(null);
    const [editRenameChatId, setEditRenameChatId] = useState<string | null>(null);
    const [tempTitle, setTempTitle] = useState("");

    const renameInputRef = useRef<HTMLInputElement | null>(null);
    const renameWrapperRef = useRef<HTMLSpanElement | null>(null);

    const [deleteModalOpen, setDeleteModalOpen] = useState({
        data: { id: "", userId: "" },
        isOpen: false
    });

    const isAnyRenameActive = Boolean(editRenameChatId);

    const filteredConversations = useMemo(() => {
        if (!searchQuery.trim()) return fetchAllConversations;
        return fetchAllConversations.filter(item =>
            (item.title || "New Chat").toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [fetchAllConversations, searchQuery]);

    /* ------------------- Chat selection ------------------- */
    const handleClickConversation = (id: string) => {
        localStorage.setItem("activeConversationID", id);
        dispatch(loadConversationMessages(id));
        dispatch(stopLoading());
    };

    /* ------------------- Rename ------------------- */
    const handleRenameChat = (convID: string, title: string) => {
        setTempTitle(title || "");
        setEditRenameChatId(convID);
        setOpenPopoverId(null);
    };

    /* Focus cursor instantly */
    useEffect(() => {
        if (!editRenameChatId) return;
        requestAnimationFrame(() => {
            renameInputRef.current?.focus();
            renameInputRef.current?.setSelectionRange(
                renameInputRef.current.value.length,
                renameInputRef.current.value.length
            );
        });
    }, [editRenameChatId]);

    /* Click outside → close rename */
    useEffect(() => {
        if (!editRenameChatId) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (renameWrapperRef.current && !renameWrapperRef.current.contains(e.target as Node)) {
                const originalTitle = fetchAllConversations.find(c => c.id === editRenameChatId)?.title || "";

                if (tempTitle.trim() && tempTitle.trim() !== originalTitle) {
                    handleSaveTitle({ preventDefault: () => { }, target: { value: tempTitle } }, editRenameChatId);
                } else {
                    setEditRenameChatId(null);
                    setTempTitle("");
                }
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [editRenameChatId, tempTitle, fetchAllConversations]);

    const handleSaveTitle = async (e: any, convId: string) => {
        e.preventDefault();
        const newTitle = e.target.value.trim();
        if (!newTitle) return;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from("conversations")
                .update({ title: newTitle })
                .eq("id", convId)
                .eq("user_id", user.id);

            if (error) throw error;

            dispatch(fetchConversations({
                userID: user.id,
                profileId: selectedProfile?.id || null
            }));

        } catch (error) {
            console.error("Error updating title:", error);
        } finally {
            setEditRenameChatId(null);
            setTempTitle("");
        }
    };

    /* ------------------- Delete ------------------- */
    const handleOpenDeleteModal = (id: string, userId: string) => {
        setDeleteModalOpen({ data: { id, userId }, isOpen: true });
    };

    const handleCloseDeleteModal = () => {
        setDeleteModalOpen({ data: { id: "", userId: "" }, isOpen: false });
    };


    /* ------------------- Render ------------------- */
    return (
        <section id="style-4" className="scrollbar flex-1 overflow-y-auto overflow-x-hidden px-4 mb-4">
            <ul className="space-y-7">
                {filteredConversations.length === 0 && searchQuery ? (
                    <li className="text-center text-sm text-gray-400 dark:text-gray-500 mt-10">
                        No conversations found
                    </li>
                ) : (
                    filteredConversations.map(item => {
                        const isRenaming = editRenameChatId === item.id;
                        const isActive = conversationID === item.id && !isRenaming;
                        return (
                            <li
                                key={item.id}
                                onClick={() => {
                                    if (isAnyRenameActive) return; // disable chat selection while renaming
                                    handleClickConversation(item.id);
                                }}
                                className={`
                                flex items-center justify-between text-sm cursor-pointer
                                ${isActive ? "rounded-full pl-3 pr-2 py-2 border border-domino/60 bg-domino/15 dark:bg-dark_border/30 dark:border-none font-medium" : "px-3 font-normal"}
                                ${isRenaming ? "bg-transparent border-none px-3 py-2" : ""}
                            `}
                            >
                                <span
                                    ref={isRenaming ? renameWrapperRef : null}
                                    onClick={e => { if (isRenaming) e.stopPropagation(); }}
                                    className={`shrink-0 truncate text-black dark:text-white ${isActive ? 'max-w-[146px] 2xl:max-w-[150px]' : 'max-w-[170px]'}`}
                                >
                                    {isRenaming ? (
                                        <Input
                                            ref={renameInputRef}
                                            value={tempTitle}
                                            onChange={e => setTempTitle(e.target.value)}
                                            placeholder="Rename chat"
                                            onKeyDown={e => {
                                                if (e.key === "Enter") handleSaveTitle(e, item.id);
                                                if (e.key === "Escape") {
                                                    setEditRenameChatId(null);
                                                    setTempTitle("");
                                                }
                                            }}
                                            classNames={{
                                                base: "w-[150px]",
                                                inputWrapper: `
                                                            h-8
                                                            px-3
                                                            bg-gray-50
                                                            dark:bg-dark_border/15
                                                            border border-gray-300
                                                            dark:border-dark_border
                                                            hover:border-gray-400
                                                            dark:hover:border-gray-500
                                                            focus-within:border-domino
                                                            focus-within:ring-1
                                                            focus-within:ring-domino/50
                                                            transition-all
                                                        `,
                                                input: `
                                                            text-sm
                                                            font-medium
                                                            text-black
                                                            dark:text-white
                                                            placeholder:text-gray-400
                                                        `
                                            }}
                                        />
                                    ) : (
                                        item.title || "New Chat"
                                    )}
                                </span>

                                {isActive && (
                                    <Popover
                                        offset={10}
                                        placement="right-start"
                                        isOpen={openPopoverId === item.id}
                                        onOpenChange={open => {
                                            setOpenPopoverId(open ? item.id : null);
                                        }}
                                    >
                                        <PopoverTrigger className="p-0">
                                            <Button
                                                isIconOnly
                                                className="m-0 p-0 bg-transparent shadow-none min-w-max w-max h-max">
                                                <EllipsisVertical size={22} className="text-domino dark:text-dark_border" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className='shadow-sm bg-white dark:bg-abbey p-0 rounded-3xl'>
                                            <section className="px-4 py-[14px]">
                                                <ul className='flex flex-col gap-y-4'>
                                                    {/* <li>
                                                        <Button
                                                            disableRipple
                                                            disableAnimation
                                                            radius="none"
                                                            className="flex bg-transparent items-center gap-x-3 h-max min-w-0 w-max p-0 m-0"
                                                            startContent={<Copy size={16} className="text-jumbo dark:text-dark_border" />}
                                                        >
                                                            <p className='text-sm font-medium text-tuatara dark:text-white'>Copy chat</p>
                                                        </Button>
                                                    </li> */}
                                                    <li>
                                                        <Button
                                                            disableRipple
                                                            disableAnimation
                                                            radius="none"
                                                            className="flex bg-transparent items-center gap-x-3 h-max min-w-0 w-max p-0 m-0"
                                                            onPress={() => handleRenameChat(item.id, item.title)}
                                                            startContent={<Pencil size={16} className="text-jumbo dark:text-dark_border" />}
                                                        >
                                                            <p className='text-sm font-medium text-tuatara dark:text-white'>Rename</p>
                                                        </Button>
                                                    </li>
                                                    {/* <li>
                                                        <Button
                                                            disableRipple
                                                            disableAnimation
                                                            radius="none"
                                                            className="flex bg-transparent items-center gap-x-3 h-max min-w-0 w-max p-0 m-0"
                                                            startContent={<Upload size={16} className="text-jumbo dark:text-dark_border" />}
                                                        >
                                                            <p className='text-sm font-medium text-tuatara dark:text-white'>Share chat</p>
                                                        </Button>
                                                    </li> */}
                                                    <Divider className="my-2-" />
                                                    <li>
                                                        <Button
                                                            disableRipple
                                                            disableAnimation
                                                            radius="none"
                                                            className="flex bg-transparent items-center gap-x-3 h-max min-w-0 w-max p-0 m-0"
                                                            onPress={() => { handleOpenDeleteModal(item.id, item.user_id); setOpenPopoverId(null) }}
                                                            startContent={<Trash2 size={16} className="text-coral_red" />}
                                                        >
                                                            <p className='text-sm font-medium text-coral_red'>Delete</p>
                                                        </Button>
                                                    </li>
                                                </ul>
                                            </section>
                                        </PopoverContent>
                                    </Popover>
                                )}
                            </li>
                        )
                    }))}
            </ul>

            {deleteModalOpen.isOpen && (
                <DeleteConversationModal
                    conversationId={deleteModalOpen.data.id}
                    userId={deleteModalOpen.data.userId}
                    onClose={handleCloseDeleteModal}
                />
            )}
        </section>
    )
}

export default ChatList
