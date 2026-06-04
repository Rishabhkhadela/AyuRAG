import { Button, Form, Input } from "@heroui/react";
import Image from "next/image";
import { Images } from "@/constants";
import { useState, useEffect } from "react";
import WelcomeModal from "../WelcomeModal";
import { Pencil, RotateCcw } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { DeleteProfilesModal } from "../DeleteProfilesModal";
import { getInitials } from "@/helpers/GetInitials";

export default function ProfileTab() {
    const { selectedProfile, sessionData } = useSelector((state: RootState) => state.dashboard);
    // console.log("selectedProfile",selectedProfile);
    const [isOpenPrakritiModal, setIsOpenPrakritiModal] = useState(false);
    const [isDeleteOpenModal, setIsDeleteOpenModal] = useState({
        id: "",
        isOpen: false
    });

    // Pre-fill form data from selectedProfile and sessionData
    const [formData, setFormData] = useState({
        name: selectedProfile?.name || "",
        email: selectedProfile?.is_UserProfile ? (sessionData?.user?.email || "") : "",
        prakriti: selectedProfile?.prakriti || ""
    });

    //displaying updated form data
    useEffect(() => {
        setFormData({
            name: selectedProfile?.name || "",
            email: selectedProfile?.is_UserProfile ? (sessionData?.user?.email || "") : "",
            prakriti: selectedProfile?.prakriti || ""
        });
    }, [selectedProfile, sessionData]);

    const handleCloseDeleteProfile = () => {
        setIsDeleteOpenModal({ id: "", isOpen: false })
    }

    const handleOpenDeleteProfileModal = (profile: any) => {
        setIsDeleteOpenModal({ id: profile.id || "", isOpen: true })
    }
    // console.log("selectedProfile",selectedProfile);

    return (
        <>
            <article className="flex items-center justify-center max-w-[256px] my-4 2xl:my-[25px]">
                <article className="relative overflow-hidden">
                    <span className="h-[69px] w-[69px] rounded-full flex items-center justify-center bg-domino text-white text-[24px] font-semibold">{getInitials(selectedProfile?.name)}</span>
                    {/* <Image src={Images.profile_img} alt="Profile" width={100} height={100} className="h-[69px] w-[69px] rounded-full" />
                    <article className="border border-white absolute bottom-0 right-0 h-[18px] w-[18px] rounded-full flex items-center justify-center bg-domino/87">
                        <Pencil size={10} className="text-white" />
                    </article> */}
                </article>
                {/* <li className='flex items-center gap-x-3'>
                    <Image src={Images.logout} alt="profile" className='w-4 h-4' />
                    <p className='text-sm font-normal text-coral_red'>Logout</p>
                </li> */}
            </article>
            <Form className='flex flex-col max-w-[256px] 2xl:space-y-3'>
                <Input
                    label='Name'
                    labelPlacement={"outside-top"}
                    placeholder='Enter your name'
                    type='text'
                    variant='bordered'
                    radius='md'
                    size='md'
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    isReadOnly
                    classNames={{
                        label: "text-black dark:text-white font-medium text-sm",
                        input: "font-normal text-sm",
                        inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    }}
                />
                {selectedProfile?.is_UserProfile && (
                    <Input
                        label='Email'
                        labelPlacement={"outside-top"}
                        placeholder='Enter your email'
                        type='text'
                        variant='bordered'
                        radius='md'
                        size='md'
                        value={formData.email}
                        isReadOnly
                        classNames={{
                            label: "text-black dark:text-white font-medium text-sm",
                            input: "font-normal text-sm",
                            inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                    />
                )}
                {!selectedProfile?.is_generic && (
                    <Input
                        label='Ayurvedic Prakriti (Body-type)'
                        labelPlacement={"outside-top"}
                        placeholder='Your prakriti type'
                        type='text'
                        variant='bordered'
                        radius='md'
                        size='md'
                        value={formData.prakriti}
                        isReadOnly
                        classNames={{
                            label: "text-black dark:text-white font-medium text-sm",
                            input: "font-normal text-sm",
                            inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                    />
                )}
                {!selectedProfile?.is_generic && (
                    <Button
                        radius='full'
                        size='md'
                        className="mt-1 2xl:mt-0 shadow-sm bg-pampas font-medium text-sm text-domino outline outline-1 outline-domino dark:bg-dark_secondary dark:text-dark_border dark:outline-dark_border transition-all duration-300 py-2"
                        onPress={() => setIsOpenPrakritiModal(true)}
                        startContent={<RotateCcw size={16} className="text-domino dark:text-dark_border" />}
                    >
                        Retake Prakriti Assessment
                    </Button>
                )}
                {/* <Button
                    radius='full'
                    size='md'
                    className="mt-1 2xl:mt-0 shadow-sm bg-pampas font-medium text-sm text-domino outline outline-1 outline-domino dark:bg-dark_secondary dark:text-dark_border dark:outline-dark_border transition-all duration-300 py-2"
                    onPress={() => setIsOpenPrakritiModal(true)}
                >
                    <Image src={Images.retake} alt="retake" className="w-[14px] h-[14px]" />
                    Retake Prakriti Assessment
                </Button> */}

                {!selectedProfile?.is_generic && (
                    <section className="max-w-[256px] mt-6">
                        <div className="border-t border-red-200 dark:border-red-900 pt-4">
                            <h3 className="text-md font-semibold text-coral_red mb-1">
                                Danger Zone
                            </h3>
                            <p className="text-xs text-coral_red/80 mb-3 font-medium">
                                Deleting this profile will permanently remove all associated data.
                            </p>

                            <Button
                                radius="full"
                                size="md"
                                color="danger"
                                className="w-full"
                                onPress={() => handleOpenDeleteProfileModal(selectedProfile)}
                            >
                                Delete Profile
                            </Button>
                        </div>
                    </section>
                )}

            </Form>

            {
                isDeleteOpenModal.isOpen &&
                <DeleteProfilesModal onClose={handleCloseDeleteProfile} id={isDeleteOpenModal.id} />
            }
            {isOpenPrakritiModal && !isDeleteOpenModal.isOpen && selectedProfile && <WelcomeModal onClose={() => setIsOpenPrakritiModal(false)} isOpen={isOpenPrakritiModal} showCancel={true} />}
        </>
    );
}
