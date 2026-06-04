"use client";

import { Modal, ModalContent, ModalBody, Button, Divider, } from "@heroui/react";
import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import Logo from "../ui/Logo";
import GeneralTab from "./settings/GeneralTab";
import ProfileTab from "./settings/ProfileTab";
import LibraryTab from "./settings/LibraryTab";
import SecurityTab from "./settings/SecurityTab";
import { useRouter } from "next/navigation";
import { Book, Lock, Settings, UserRound } from "lucide-react";
import { RootState } from "@/store/store";
import SetPassword from "./settings/SetPassword";

const tabs = [
    { key: "general", label: "General", icon: <Settings size={16} className="text-domino dark:text-dark_border" /> },
    { key: "profile", label: "Profile", icon: <UserRound size={17} className="text-domino dark:text-dark_border" /> },
    // { key: "library", label: "Library", icon: <Book size={16} className="text-domino dark:text-dark_border" /> },
    { key: "security", label: "Security", icon: <Lock size={16} className="text-domino dark:text-dark_border" /> },
];

type Props = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function SettingModal({ isOpen, onOpenChange }: Props) {
    const router = useRouter();
    const { selectedProfile, sessionData } = useSelector((state: RootState) => state.dashboard);
    const [activeTab, setActiveTab] = useState("general");
    const submitRef = useRef<(() => void) | null>(null);
    const submitSetPasswordRef = useRef<(() => void) | null>(null);

    const provider = sessionData.session.session.user.app_metadata.provider;

    const handleSecuritySuccess = () => {
        // router.push("/");
        onOpenChange(false);
        // Redirect to the current profile page instead of root
        if (selectedProfile?.id) {
            router.push(`/profile/${selectedProfile.id}`);
        }
        // else {
        //     router.push("/multi-user");
        // }
    }

    const renderContent = () => {
        switch (activeTab) {
            case "general":
                return <GeneralTab />;
            case "profile":
                return <ProfileTab />;
            case "library":
                return <LibraryTab />;
            case "security":

                if (provider === "google") {
                    return <SetPassword onSubmitRef={submitSetPasswordRef} />
                } else {
                    return <SecurityTab onSubmitRef={submitRef} onSuccess={handleSecuritySuccess} />;
                }
            default:
                return null;
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            hideCloseButton
            onOpenChange={onOpenChange}
            size="3xl"
            backdrop="blur"
            classNames={{ wrapper: "p-0" }}
        >
            <ModalContent className="rounded-3xl overflow-hidden bg-white dark:bg-dark_primary p-0">

                <ModalBody className="p-0">
                    <section className="flex">
                        {/* SIDEBAR */}
                        <aside className="w-[223px] bg-pampas dark:bg-dark_secondary border-r border-domino/25 dark:border-dark_border/25 flex flex-col px-4 py-4 2xl:py-6">
                            <Logo className="mb-10" logoClassName="w-[35px] h-[35px]" textClassName="font-semibold text-xl" />
                            <section className="flex flex-col gap-4">
                                {tabs.map((tab) => (
                                    <div
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex cursor-pointer items-center gap-3 rounded-full text-sm text-tuatara dark:text-white ${activeTab === tab.key ? "rounded-full px-3 py-2 border border-domino/60 bg-domino/15 dark:bg-dark_border/30 dark:border-none font-medium" : "px-3 font-normal"}`}
                                    >
                                        {tab.icon}
                                        {tab.label}
                                    </div>
                                ))}
                            </section>
                        </aside>

                        {/* MAIN PANEL */}
                        <section className="flex-1 py-4 2xl:py-5 px-[30px]">
                            <h2 className="text-[22px] font-semibold text-tuatara dark:text-white">{tabs.find((tab) => tab.key === activeTab)?.label}</h2>
                            <Divider className="mt-4 2xl:mt-5" />
                            <section className="mb-7 2xl:mb-10">{renderContent()}</section>
                            <Divider className="mb-4 2xl:mb-5" />

                            <section className="flex justify-end gap-x-[15px]">
                                {activeTab === 'library' ? (
                                    <Button radius='full' size='md' className="shadow-sm bg-sushi font-medium text-sm text-alabaster transition-all duration-300 mb-2 py-2">
                                        Upload Document
                                    </Button>
                                ) : (
                                    <>
                                        <Button onPress={() => onOpenChange(false)} radius='full' size='md' className="shadow-sm bg-pampas font-medium text-sm text-domino outline outline-1 outline-domino dark:text-dark_border dark:bg-dark_secondary dark:outline-dark_border transition-all duration-300 mb-2 py-2">
                                            Cancel
                                        </Button>
                                        {activeTab === "security" ? (
                                            <>
                                                {provider === "google" ? (
                                                    <Button radius='full' size='md' className="shadow-sm bg-sushi font-medium text-sm text-alabaster transition-all duration-300 mb-2 py-2" onPress={() => submitSetPasswordRef.current?.()}>
                                                        Set Password
                                                    </Button>
                                                ) : (
                                                    <Button radius='full' size='md' className="shadow-sm bg-sushi font-medium text-sm text-alabaster transition-all duration-300 mb-2 py-2" onPress={() => submitRef.current?.()}>
                                                        Change Password
                                                    </Button>
                                                )}
                                            </>
                                        ) : activeTab === "profile" ? (
                                            <Button radius='full' size='md' className="shadow-sm bg-sushi font-medium text-sm text-alabaster transition-all duration-300 mb-2 py-2" isDisabled>
                                                Save
                                            </Button>
                                        ) : (
                                            <Button radius='full' size='md' className="shadow-sm bg-sushi font-medium text-sm text-alabaster transition-all duration-300 mb-2 py-2">
                                                Save
                                            </Button>
                                        )}
                                    </>
                                )}
                            </section>
                        </section>
                    </section>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
}