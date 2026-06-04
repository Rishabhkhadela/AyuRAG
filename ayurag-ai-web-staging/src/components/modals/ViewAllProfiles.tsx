'use client'
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Divider, RadioGroup, Radio, Input, } from "@heroui/react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Images } from "@/constants";

import { useDispatch, useSelector } from "react-redux";
import { clearChat, setSelectedProfile, stopLoading } from "@/slices/Dashboard/DashboardSlice";
import { useRouter } from "next/navigation";
import { RootState } from "@/store/store";
import { formattedName } from "@/helpers/FormattedName";
import { Search } from "lucide-react";
import { getInitials } from "@/helpers/GetInitials";

const ViewAllProfiles = ({ handleClose, isOpen, profiles }: { handleClose: () => void, isOpen: boolean, profiles: any[] }) => {
    const { selectedProfile } = useSelector((state: RootState) => state.dashboard);
    const [selected, setSelected] = useState<string>("");
    const dispatch = useDispatch();
    const router = useRouter();

    useEffect(() => {
        if (isOpen && selectedProfile?.id) {
            setSelected(selectedProfile.id);
        }
    }, [isOpen, selectedProfile?.id]);

    const handleContinue = () => {
        if (selected) {
            if (selected === selectedProfile?.id) {
                handleClose();
                return;
            }
            const profile = profiles.find(p => p.id === selected);
            if (profile) {
                // 1. Save to localStorage
                localStorage.setItem("selectedUserProfile", JSON.stringify(profile));

                // 2. Clear previous chat state to avoid mixing data
                dispatch(clearChat());
                dispatch(stopLoading());
                localStorage.removeItem("activeConversationID");

                // 3. Update Redux
                dispatch(setSelectedProfile(profile));

                // 4. Always navigate to dynamic route
                router.push(`/profile/${profile.id}`);
            }
        }
        handleClose();
    };

    return (
        <section>
            <Modal
                backdrop="blur"
                isOpen={isOpen}
                onClose={handleClose}
                size="3xl"
                onOpenChange={(open) => { if (!open) handleClose(); }}
                hideCloseButton={true}
                scrollBehavior="inside"
            >
                <ModalContent className="p-[30px] dark:bg-dark_primary">
                    <ModalHeader className="p-0">
                        <h3 className="font-semibold text-tuatara dark:text-white text-[22px]">Profile</h3>
                    </ModalHeader>
                    <Divider className="my-5" />
                    {/* <Input
                        placeholder='Search...'
                        type='text'
                        variant='bordered'
                        radius='md'
                        size='md'
                        classNames={{
                            label: "text-tuatara dark:text-white font-medium text-sm",
                            input: "font-normal text-sm",
                            inputWrapper: "mb-2.5 max-w-[220px] text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-white dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                        startContent={<Search size={16} className="text-jumbo dark:text-dark_border" />}
                    /> */}

                    <ModalBody className="p-0 overflow-y-auto">
                        <RadioGroup value={selected} onValueChange={setSelected} classNames={{ wrapper: "gap-0" }}>
                            <table className="w-full border-collapse text-sm">
                                <thead className="border-b border-domino dark:border-dark_border">
                                    <tr className="text-tuatara dark:text-white">
                                        <th className="py-2.5" />
                                        <th className="py-2.5 font-normal text-sm text-center">Profile Name</th>
                                        <th className="py-2.5 font-normal text-sm text-center">Birthdate</th>
                                        <th className="py-2.5 font-normal text-sm text-center">Gender</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-domino/50 dark:divide-dark_border/50">
                                    {profiles && profiles.map((profile, index) => (
                                        <tr key={index} className="transition-colors cursor-pointer" onClick={() => setSelected(profile.id)}>
                                            <td className="align-middle text-center"><Radio color="success" value={profile.id} /></td>

                                            <td className="py-2.5">
                                                <article className="flex items-center justify-center">
                                                    <figure className="flex items-center text-start min-w-[120px] max-w-[120px] gap-x-2.5">
                                                        {/* <Image src={profile.image ? profile.image : Images.user_1} alt="profile avatar" width={40} height={40} className="rounded-full h-[22px] w-[22px]" /> */}
                                                        <span className="w-[25px] h-[25px] text-xs font-bold bg-[#6caf3c] text-white rounded-full w-6 h-6 flex items-center justify-center shrink-0">{getInitials(profile?.name)}</span>

                                                        <p className="font-medium text-sm text-tuatara dark:text-white max-w-[120px] shrink-0 truncate">{formattedName(profile.name)}</p>
                                                    </figure>
                                                </article>
                                            </td>

                                            <td className="py-2.5 font-normal text-tuatara dark:text-white text-center">{profile.dob || "N/A"}</td>

                                            <td className="py-2.5 font-normal text-tuatara dark:text-white text-center">{profile.gender || "N/A"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </RadioGroup>
                    </ModalBody>

                    <ModalFooter className="p-0 mt-[30px]">
                        <Button onPress={handleContinue} radius='full' className={`shadow-none bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 h-max min-w-0 w-max px-[14px] !py-2`}>
                            Continue
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </section>
    )
}

export default ViewAllProfiles
