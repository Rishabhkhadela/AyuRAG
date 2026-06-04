
import { supabase } from "@/lib/SupabaseClient";
import { clearChatOnDelete, fetchConversations, loadConversationMessages } from "@/slices/Dashboard/DashboardSlice";
import { AppDispatch, RootState } from "@/store/store";
import { addToast, Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@heroui/react";
import { Trash2, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

export const DeleteConversationModal = ({
    conversationId,
    userId,
    onClose
}: {
    conversationId: string;
    userId: string;
    onClose: () => void;
}) => {
    const dispatch = useDispatch<AppDispatch>();
    const { conversationID, fetchAllConversations, selectedProfile } = useSelector((state: RootState) => state.dashboard);


    const handleDeleteConversation = async () => {
        const isActiveConversation = conversationID === conversationId;

        // Get current conversations list before deletion to find the index
        const currentIndex = fetchAllConversations?.findIndex((conv: any) => conv.id === conversationId) ?? -1;

        await supabase.from("messages").delete().eq("conversation_id", conversationId);

        const { error } = await supabase
            .from("conversations")
            .delete()
            .eq("id", conversationId)
            .eq("user_id", userId);

        if (error) {
            addToast({
                title: "Error",
                description: "Failed to delete conversation",
                color: "danger",
                variant: "bordered",
            })
            return error;
        }

        addToast({
            title: "Success",
            description: "Conversation deleted successfully",
            color: "success",
            variant: "bordered",
        })

        onClose();

        // Fetch updated conversations list
        await dispatch(fetchConversations({
            userID: userId,
            profileId: selectedProfile?.id || null
        }));

        // When the chat gets deleted the new page is open
        if (isActiveConversation) {
            // if (result.payload && Array.isArray(result.payload) && result.payload.length > 0) {
            //     // Load the previous conversation in the list
            //     // If deleted was at index 0, load the new first conversation (which was previously at index 1)
            //     // Otherwise, load the conversation at index - 1 (the one that was above it)
            //     const previousIndex = currentIndex > 0 ? currentIndex - 1 : 0;
            //     const conversationToLoad = result.payload[previousIndex];
            //     dispatch(loadConversationMessages(conversationToLoad.id));
            // } else {
            // If no conversations left, clear the chat and show welcome page
            dispatch(clearChatOnDelete());
            // }
        }
    }

    return (
        <Modal
            isOpen={true}
            onOpenChange={onClose}
            backdrop="blur"
            placement="center"
            hideCloseButton
            className="rounded-3xl w-max"
        >
            <ModalContent className="p-0 dark:bg-abbey">
                <Button
                    isIconOnly
                    disableRipple
                    disableAnimation
                    className="p-0 m-0 bg-transparent shadow-none absolute top-3 right-3"
                    onPress={onClose}
                >
                    <X size={16} className="text-jumbo dark:text-dark_border" />
                </Button>


                <ModalBody className="px-6 pt-6 pb-0 mb-5 gap-0">
                    <article className="flex items-center justify-center h-10 w-10 bg-pampas dark:bg-dark_primary/20 rounded-full">
                        <Trash2 size={16} className="text-coral_red" />
                    </article>
                    <h3 className="font-medium text-tuatara dark:text-white text-base mt-3 mb-2 leading-none p-0">Delete Chat</h3>
                    <p className="font-normal text-domino dark:text-dark_border text-sm max-w-xs">Are you sure you want to delete this chat? This action cannot be undone.</p>
                </ModalBody>

                <ModalFooter className="px-6 pb-6 pt-0 gap-0">
                    <Button onPress={onClose} radius='full' size='md' className="shadow-sm bg-pampas dark:bg-dark_primary/20 font-medium text-sm text-domino dark:text-dark_border outline outline-1 outline-domino dark:outline-dark_border transition-all duration-300 py-2">
                        Cancel
                    </Button>

                    <Button onPress={handleDeleteConversation} radius='full' size='md' className="shadow-sm bg-coral_red font-medium text-sm text-alabaster transition-all duration-300 py-2 ml-[15px]">
                        Delete
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};
