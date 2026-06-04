'use client'
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    useDisclosure,
    Divider,
    RadioGroup,
    Radio,
    Progress,
    Input,
    Select,
    SelectItem,
    DatePicker,
} from "@heroui/react";
import { parseDate, getLocalTimeZone, today } from "@internationalized/date";
import Logo from "../ui/Logo";
import { useState } from "react";
import { Questionnaire, VikritiOptions, ConditionOptions } from "./Questions";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { Genders, Images } from "@/constants";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { createSubProfile, determinePrakriti, fetchUserProfiles, setSelectedProfile } from "@/slices/Dashboard/DashboardSlice";
import { useRouter } from "next/navigation";
import { formattedName } from "@/helpers/FormattedName";
import { ArrowUpRight, RotateCcw } from "lucide-react";

const WelcomeModal = ({ onClose, isOpen, isAddMode = false, showCancel = false, preventRedirectOnCancel = false }: { onClose: () => void, isOpen: boolean, isAddMode?: boolean, showCancel?: boolean, preventRedirectOnCancel?: boolean }) => {

    const [showCustomInput, setShowCustomInput] = useState(false);
    const [currentStep, setCurrentStep] = useState(isAddMode ? -1 : 0);
    const [answers, setAnswers] = useState<any[]>([]);
    const [selectedVikriti, setSelectedVikriti] = useState<string[]>([]);
    const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [profileInfo, setProfileInfo] = useState({
        name: "",
        gender: "",
        dob: ""
    });
    const [newProfileId, setNewProfileId] = useState<string | null>(null);

    // Step layout after the profile-info step (-1):
    //   0 .. Questionnaire.length-1     → prakriti questions
    //   Questionnaire.length            → Vikriti multi-select
    //   Questionnaire.length + 1        → Conditions multi-select
    //   Questionnaire.length + 2        → result / thank-you
    const VIKRITI_STEP = Questionnaire.length;
    const CONDITIONS_STEP = Questionnaire.length + 1;
    const totalSteps = Questionnaire.length + 2; // +2 for vikriti & conditions
    const isVikritiStep = currentStep === VIKRITI_STEP;
    const isConditionsStep = currentStep === CONDITIONS_STEP;
    const isThankYouSlide = currentStep === totalSteps;
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();

    const { sessionData, fetchPrakriti, selectedProfile } = useSelector((state: RootState) => state.dashboard);

    const handleChange = (question: any, value: any) => {
        const selectedOption = question.options.find((opt: any) => opt.label === value);
        setShowCustomInput(selectedOption?.isOtherOption || false);

        // Update or add the answer for the current question
        setAnswers((prev: any[]) => {
            const existingIndex = prev.findIndex(item => item.question === question.question);
            const newAnswer = {
                topic: question.topic,
                question: question.question,
                answer: value
            };

            if (existingIndex !== -1) {
                const updated = [...prev];   // Update existing answer
                updated[existingIndex] = newAnswer;
                return updated;
            } else {
                return [...prev, newAnswer]; // Add new answer
            }
        });
    };

    const handleNext = async () => {
        setIsLoading(true);
        if (currentStep === -1) {
            setCurrentStep(0);
        } else if (currentStep === totalSteps - 1) {

            // if (isAddMode) {
            //     // First create the sub-profile
            //     const profilePayload = {
            //         user_id: sessionData?.user?.user_id || "",
            //         name: profileInfo.name,
            //         gender: profileInfo.gender,
            //         dob: profileInfo.dob
            //     };
            //     const createRes: any = await dispatch(createSubProfile(profilePayload));
            //     if (createRes.payload?.id) {
            //         targetProfileId = createRes.payload.id;
            //         setNewProfileId(targetProfileId);
            //     }
            // }
            // 1. Determine Prakriti first for all cases
            const prakritiPayload = {
                answers: answers,
                user_id: sessionData?.user?.user_id,
                profile_id: isAddMode ? (newProfileId || null) : selectedProfile?.id,
                gender: isAddMode ? profileInfo.gender : (selectedProfile?.gender || sessionData?.user?.gender),
                dob: isAddMode ? profileInfo.dob : (selectedProfile?.dob || sessionData?.user?.dob),
                new_profile_name: isAddMode ? profileInfo.name : (selectedProfile?.name || sessionData?.user?.display_name),
                vikriti: selectedVikriti,
                conditions: selectedConditions.filter((c) => c !== "None of the above"),
            }

            const prakritiRes: any = await dispatch(determinePrakriti(prakritiPayload));

            // 2. If adding a new profile, capture the ID from the backend response
            if (isAddMode && prakritiRes.payload?.data?.profile_id) {
                const createdProfileId = prakritiRes.payload.data.profile_id;
                setNewProfileId(createdProfileId);

                // 3. Immediately fetch profiles to ensure the new profile appears in the dropdown/sidebar
                if (sessionData?.user?.user_id) {
                    // console.log("inside thsi condition")
                    dispatch(fetchUserProfiles(sessionData.user.user_id));
                }
            }

            setCurrentStep(currentStep + 1);
        } else if (currentStep < totalSteps - 1) {
            setCurrentStep(currentStep + 1);
        }
        setIsLoading(false);
        setShowCustomInput(false);
    };

    const handleNavigateToDashboard = async () => {
        if (isAddMode && newProfileId) {
            const newProfile = {
                id: newProfileId,
                name: profileInfo.name,
                gender: profileInfo.gender,
                dob: profileInfo.dob,
                prakriti: fetchPrakriti?.prakriti,
                is_generic: false,
                is_UserProfile: false
            };

            // 1. Sync state and localStorage
            localStorage.setItem("selectedUserProfile", JSON.stringify(newProfile));
            dispatch(setSelectedProfile(newProfile));

            // 2. Fetch profiles again to ensure the global list is updated
            if (sessionData?.user?.user_id) {
                dispatch(fetchUserProfiles(sessionData.user.user_id));
            }

            handleClose();

            // 3. Navigate directly to the profile's dashboard
            router.push(`/profile/${newProfileId}`);
            return;
        }

        if (sessionData?.user?.prakriti || fetchPrakriti?.prakriti) {
            const profileId = selectedProfile?.id || sessionData?.user?.user_id;
            handleClose();

            if (profileId) {
                router.push(`/profile/${profileId}`);
            } else {
                router.push("/");
            }
        }
    }

    const resetModal = () => {
        setCurrentStep(isAddMode ? -1 : 0);
        setSelectedVikriti([]);
        setSelectedConditions([]);
        // setAnswers([]);
        setProfileInfo({
            name: "",
            gender: "",
            dob: ""
        });
        // setShowCustomInput(false);
        // setIsLoading(false);
        // setNewProfileId(null);
    }

    const toggleVikriti = (opt: string) => {
        setSelectedVikriti((prev) =>
            prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
        );
    };

    const toggleCondition = (opt: string) => {
        setSelectedConditions((prev) => {
            // "None of the above" is mutually exclusive with everything else.
            if (opt === "None of the above") {
                return prev.includes(opt) ? [] : ["None of the above"];
            }
            const without_none = prev.filter((x) => x !== "None of the above");
            return without_none.includes(opt)
                ? without_none.filter((x) => x !== opt)
                : [...without_none, opt];
        });
    };

    const handleBack = () => {
        if (isAddMode && currentStep === -1) return;
        // If we have a newProfileId, it means we've already created the profile/submitted once.
        // So we shouldn't allow going back to step -1 (profile details) during a retake.
        console.log("newProfileId in handleback", newProfileId);
        if (isAddMode && currentStep === 0 && newProfileId) return;

        if (currentStep > (isAddMode ? -1 : 0)) setCurrentStep(currentStep - 1);
    };

    const handleCancel = () => {
        localStorage.removeItem("isAddProfileMode");
        //    if (isAddMode) {
        if (isAddMode && !preventRedirectOnCancel) {
            router.push("/multi-user");
        }
        resetModal();
        onClose();
    };

    const handleClose = () => {
        localStorage.removeItem("isAddProfileMode");
        resetModal();
        onClose();
    };

    const currentQuestion = currentStep >= 0 && currentStep < Questionnaire.length ? Questionnaire[currentStep] : undefined;
    const currentAnswer = answers.find(ans => ans.question === currentQuestion?.question);
    // Prakriti questions must be answered; vikriti & conditions are optional (multi-select).
    const isCurrentQuestionAnswered = isVikritiStep || isConditionsStep
        ? true
        : !!currentAnswer;
    const isProfileInfoFilled = profileInfo.name && profileInfo.gender && profileInfo.dob;

    return (
        <section>
            <Modal
                backdrop="blur"
                isOpen={isOpen}
                onClose={handleClose}
                size="3xl"
                onOpenChange={(open) => {
                    if (!open) {
                        handleClose();
                    }
                }}
                isDismissable={false}
                hideCloseButton={true}
                scrollBehavior="inside"
            >
                <ModalContent className="px-5">
                    <ModalHeader className="flex items-start justify-between px-0">
                        <Logo logoClassName="w-[35px] h-[35px]" textClassName="text-xl font-semibold" />
                        <p className="font-medium text-tuatara dark:text-white text-base">{isAddMode ? `Welcome ${formattedName(profileInfo.name)}` : `Welcome ${formattedName(selectedProfile?.name ?? sessionData?.user?.display_name)}`}!</p>
                    </ModalHeader>
                    <article className="mb-5">
                        <h3 className="font-semibold text-tuatara dark:text-white text-[22px] mb-5">{`${currentStep === -1 ? 'Enter Details & get personalized questions' : 'Discover your prakriti (Ayurvedic Body Type).'}`}</h3>
                        <p className="font-medium text-jumbo text-sm">Ayurveda treats the individual, not just the disease.</p>
                        <p className="font-medium text-jumbo text-sm">Knowing your dominant Dosha (Vata, Pitta, or Kapha) helps us tailor remedies for your body type.</p>
                    </article>
                    <Divider className="mb-[30px]" />

                    <ModalBody className="px-0 overflow-hidden">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, y: 40 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -40 }}
                                transition={{
                                    duration: 0.45,
                                    ease: [0.25, 0.1, 0.25, 1],
                                    opacity: { duration: 0.35 },
                                }}
                                className="flex flex-col"
                            >
                                {currentStep === -1 ? (
                                    <>
                                        <div className="flex flex-col gap-3 max-w-[350px]">
                                            <Input
                                                label='Your name'
                                                labelPlacement={"outside-top"}
                                                placeholder='Enter your name'
                                                type='text'
                                                variant='bordered'
                                                radius='md'
                                                size='md'
                                                value={profileInfo.name}
                                                // maxLength={16}
                                                onValueChange={(val) => {
                                                    if (val.startsWith(" ")) return;
                                                    setProfileInfo({ ...profileInfo, name: val })
                                                }}
                                                // description={`${profileInfo.name.length}/16 characters`}
                                                classNames={{
                                                    label: "text-black dark:text-white font-medium text-sm",
                                                    input: "font-normal text-sm",
                                                    inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                                                }}
                                            />
                                            <Select
                                                label="Gender"
                                                labelPlacement={"outside"}
                                                placeholder="Select an Gender"
                                                variant='bordered'
                                                radius='md'
                                                size='md'
                                                selectedKeys={profileInfo.gender ? [profileInfo.gender] : []}
                                                onSelectionChange={(keys: any) => setProfileInfo({ ...profileInfo, gender: Array.from(keys)[0] as string })}
                                                classNames={{
                                                    label: "!text-black dark:!text-white !font-medium !text-sm",
                                                    trigger: "border border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                                                    value: "text-domino dark:text-dark_border",
                                                    popoverContent: "text-domino dark:text-dark_border",
                                                }}
                                            >
                                                {Genders.map((g) => (
                                                    <SelectItem key={g.key}>{g.label}</SelectItem>
                                                ))}
                                            </Select>

                                            <DatePicker
                                                autoFocus
                                                showMonthAndYearPickers
                                                maxValue={today(getLocalTimeZone())}
                                                className="text-domino -mt-[2px]"
                                                label={"Date of Birth"}
                                                labelPlacement={"outside"}
                                                variant='bordered'
                                                placeholderValue={parseDate("2000-01-01")}
                                                radius='md'
                                                size='md'
                                                value={profileInfo.dob ? parseDate(profileInfo.dob) : null}
                                                onChange={(date) => setProfileInfo({ ...profileInfo, dob: date ? date.toString() : "" })}
                                                classNames={{
                                                    label: "text-black dark:text-white font-medium text-sm",
                                                    inputWrapper: "border-[1px] border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                                                    segment: "!text-domino dark:!text-dark_border",
                                                }}
                                            />
                                        </div>
                                    </>
                                ) : isVikritiStep ? (
                                    <>
                                        <h4 className="font-semibold text-tuatara dark:text-white text-[22px] leading-none mb-2">
                                            Current Concerns
                                        </h4>
                                        <p className="font-medium text-jumbo text-sm mb-5 leading-none">
                                            What&apos;s troubling you most right now? (Select all that apply — or skip)
                                        </p>
                                    </>
                                ) : isConditionsStep ? (
                                    <>
                                        <h4 className="font-semibold text-tuatara dark:text-white text-[22px] leading-none mb-2">
                                            Existing Conditions
                                        </h4>
                                        <p className="font-medium text-jumbo text-sm mb-5 leading-none">
                                            Do you have any diagnosed conditions? This helps us flag herb / dietary cautions.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <h4 className="font-semibold text-tuatara dark:text-white text-[22px] leading-none mb-2">
                                            {isThankYouSlide ? `${fetchPrakriti?.prakriti}` : `${currentQuestion?.q_id}. ${currentQuestion?.topic}`}
                                        </h4>

                                        <p className="font-medium text-jumbo text-sm mb-5 leading-none">
                                            {isThankYouSlide ? `${fetchPrakriti?.reasoning}` : currentQuestion?.question}
                                        </p>
                                    </>
                                )}

                                {/* {isThankYouSlide ?
                                    <>
                                        <p className="font-semibold text-sm text-tuatara dark:text-white mb-2.5">
                                            Key Characteristics:
                                        </p>
                                        <ul className='font-medium text-sm text-tuatara dark:text-white list-disc pl-7 space-y-2.5'>
                                            <li>Quick thinking and creativity</li>
                                            <li>Light and energetic body frame</li>
                                            <li>Variable appetite and digestion</li>
                                            <li>Tendency towards dry skin</li>
                                        </ul>
                                    </>
                                    : */}
                                {currentStep !== -1 && !isVikritiStep && !isConditionsStep && !isThankYouSlide && (
                                    <RadioGroup
                                        value={currentAnswer?.answer || ""}
                                        onValueChange={(val) => handleChange(currentQuestion, val)}
                                    >
                                        {currentQuestion?.options?.map((option, index) => (
                                            <Radio
                                                key={index}
                                                value={option.label}
                                                className="flex items-center gap-3 mb-1"
                                                color="success"
                                                classNames={{
                                                    label: "font-medium text-tuatara dark:text-white text-sm",
                                                }}
                                            >
                                                {option.label}
                                            </Radio>
                                        ))}
                                    </RadioGroup>
                                )}

                                {(isVikritiStep || isConditionsStep) && (
                                    <div className="flex flex-wrap gap-2">
                                        {(isVikritiStep ? VikritiOptions : ConditionOptions).map((opt) => {
                                            const selected = isVikritiStep
                                                ? selectedVikriti.includes(opt)
                                                : selectedConditions.includes(opt);
                                            const onToggle = () =>
                                                isVikritiStep ? toggleVikriti(opt) : toggleCondition(opt);
                                            return (
                                                <button
                                                    key={opt}
                                                    type="button"
                                                    onClick={onToggle}
                                                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                                                        selected
                                                            ? "bg-sushi text-white border-sushi"
                                                            : "bg-white dark:bg-dark_border/15 text-tuatara dark:text-white border-domino dark:border-dark_border hover:border-sushi"
                                                    }`}
                                                >
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                {/* } */}

                                {showCustomInput && (
                                    <Input
                                        size='md'
                                        radius='md'
                                        type='text'
                                        variant='bordered'
                                        placeholder="Type your answer..."
                                        classNames={{
                                            base: "mt-1 max-w-[506px]",
                                            label: "text-black dark:text-white font-medium text-sm",
                                            input: "font-normal text-sm",
                                            inputWrapper: `text-domino border border-domino/50 hover:border-sushi focus-within:border-sushi bg-white dark:bg-black`,
                                        }}
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                        <Progress
                            aria-label="Loading..."
                            size="sm"
                            value={((currentStep + 1 + (isAddMode ? 1 : 0)) / (totalSteps + (isAddMode ? 1 : 0))) * 90}
                            classNames={{
                                track: "bg-athens_gray dark:bg-dark_border/10",
                                indicator: "bg-domino dark:bg-dark_border",
                                base: "w-full h-[2.5px] mt-[54px]",
                            }}
                        />
                    </ModalBody>

                    <ModalFooter>
                        {isThankYouSlide ?
                            <>
                                <Button onPress={() => {
                                    setCurrentStep(0);
                                    setAnswers([]);
                                    setSelectedVikriti([]);
                                    setSelectedConditions([]);
                                }} radius='full' size='md' className="gap-0 gap-x-2 shadow-sm bg-pampas font-medium text-sm text-domino outline outline-1 outline-domino dark:bg-dark_secondary dark:text-dark_border dark:outline-dark_border transition-all duration-300 mb-2 py-2"
                                    startContent={<RotateCcw size={16} className="text-domino dark:text-dark_border" />}
                                >
                                    Retake Test
                                </Button>
                                <Button onPress={handleNavigateToDashboard} radius='full' size='md' className="gap-0 gap-x-2 shadow-sm bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 py-2"
                                    endContent={<ArrowUpRight size={20} className="text-alabaster" />}
                                >
                                    Get Recommendations
                                </Button>
                            </>
                            :
                            <>
                                {/* {((isAddMode && currentStep === -1) || showCancel || (!isAddMode && currentStep === 0 && sessionData?.user?.prakriti)) ? */}
                                {((isAddMode && currentStep === -1) || showCancel || (!isAddMode && currentStep === 0 && selectedProfile?.prakriti)) ?
                                    <Button onPress={handleCancel} radius="full" size="md"
                                        className="shadow-sm bg-pampas font-medium text-sm text-domino outline outline-1 outline-domino dark:bg-dark_secondary dark:text-dark_border dark:outline-dark_border transition-all duration-300 mb-2 py-2">
                                        Cancel</Button>
                                    :
                                    // currentStep !== totalSteps - 1 &&
                                    <Button
                                        onPress={handleBack}
                                        radius='full'
                                        size='md'
                                        // isDisabled={isAddMode ? currentStep === -1 : currentStep === 0}
                                        isDisabled={isAddMode ? (currentStep === -1 || (currentStep === 0 && !!newProfileId)) : (currentStep === 0 || (currentStep === totalSteps - 1 && isCurrentQuestionAnswered))}
                                        className="shadow-sm bg-pampas font-medium text-sm text-domino outline outline-1 outline-domino dark:bg-dark_secondary dark:text-dark_border dark:outline-dark_border transition-all duration-300 mb-2 py-2"
                                    >
                                        Back
                                    </Button>
                                }

                                <Button
                                    isLoading={isLoading}
                                    isDisabled={isLoading || (currentStep === -1 ? !isProfileInfoFilled : !isCurrentQuestionAnswered)}
                                    onPress={handleNext} radius='full' size='md' className={`shadow-sm bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 py-2`}>
                                    {currentStep === totalSteps - 1 ? "Submit" : "Next"}
                                </Button>
                            </>
                        }
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </section >
    )
}

export default WelcomeModal
