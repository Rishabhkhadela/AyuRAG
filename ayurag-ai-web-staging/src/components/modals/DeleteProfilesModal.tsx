import { Button, Modal, ModalBody, ModalContent, ModalFooter, addToast } from "@heroui/react"
import { Trash2, X } from "lucide-react"
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { deleteProfile } from "@/slices/Dashboard/DashboardSlice";
import { useRouter } from "next/navigation";

export const DeleteProfilesModal = ({
    id,
    onClose
}: {
    id: string;
    onClose: () => void;
}) => {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const { userProfiles, sessionData } = useSelector((state: RootState) => state.dashboard);

    const handleDeleteProfiles = async () => {
        // Find the profile to be deleted to check its type (is_UserProfile)
        // Note: We search inside the handler to ensure fresh data
        const profileToDelete = userProfiles.find(p => p.id === id);
        // console.log("profileToDelete", profileToDelete, profileToDelete.is_UserProfile)

        if (!profileToDelete) {
            addToast({
                title: "Error",
                description: "Profile not found",
                variant: "bordered",
                color: "danger",
            });
            return;
        }

        try {
            await dispatch(deleteProfile({
                id: profileToDelete.id,
                is_UserProfile: !!profileToDelete.is_UserProfile,
                userId: sessionData?.user?.user_id
            })).unwrap();

            addToast({
                title: "Success",
                description: "Profile deleted successfully",
                variant: "bordered",
                color: "success",
            });
            onClose();

            // Case 1: Main User Profile Deleted -> Logic already handled in Thunk (logout), just redirect.
            if (profileToDelete.is_UserProfile) {
                router.push("/sign-in");
            } else {
                // Case 2: Sub-profile Deleted -> Redirect to multi-user
                router.push("/multi-user");
            }

        } catch (error: any) {
            addToast({
                title: "Error",
                description: error,
                variant: "bordered",
                color: "danger",
            });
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
                    <h3 className="font-medium text-tuatara dark:text-white text-base mt-3 mb-2 leading-none p-0">Delete Profile</h3>
                    <p className="font-normal text-domino dark:text-dark_border text-sm max-w-xs">Are you sure you want to delete this profile? This action cannot be undone.</p>
                </ModalBody>

                <ModalFooter className="px-6 pb-6 pt-0 gap-0">
                    <Button onPress={onClose} radius='full' size='md' className="shadow-sm bg-pampas dark:bg-dark_primary/20 font-medium text-sm text-domino dark:text-dark_border outline outline-1 outline-domino dark:outline-dark_border transition-all duration-300 py-2">
                        Cancel
                    </Button>

                    <Button
                        onPress={handleDeleteProfiles}
                        radius='full' size='md' className="shadow-sm bg-coral_red font-medium text-sm text-alabaster transition-all duration-300 py-2 ml-[15px]">
                        Delete
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    )
}
