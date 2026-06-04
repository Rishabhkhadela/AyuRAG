'use client';
import Logo from "@/components/ui/Logo";
import { Images } from "@/constants";
import { fetchConversations, fetchUpdatedPrakriti, loadConversationMessages, saveConversationId, sendQuery, sendUserMessage, setSelectedProfile } from "@/slices/Dashboard/DashboardSlice";
import { Button, Textarea } from "@heroui/react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, useParams } from "next/navigation";
import type { AppDispatch, RootState } from "@/store/store";
import { CalculateAge } from "@/helpers/CalculateAge";
import { supabase } from "@/lib/SupabaseClient";
import { CitationDrawer } from "@/components/drawer/CitationDrawer";
import WelcomeModal from "@/components/modals/WelcomeModal";
import { formattedName } from "@/helpers/FormattedName";
import { Copy, Pencil } from "lucide-react";
import StreamingText from "@/helpers/StreamingText";
import { MarkdownResponse } from "./MarkdownResponse";
import { getInitials } from "@/helpers/GetInitials";

export default function DashboardHome() {
    const [message, setMessage] = useState("");
    const [openCitationDrawer, setOpenCitationDrawer] = useState(false);
    const [currentCitationSources, setCurrentCitationSources] = useState<any>([]);
    const [selectedCitation, setSelectedCitation] = useState<number | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    // const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [copiedIndex, setCopiedIndex] = useState<string | number | null>(null);
    const [isFirstPrompt, setIsFirstPrompt] = useState(true);
    const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(false);
    const [isAddMode, setIsAddMode] = useState<boolean>(false);
    const [isUserScrolling, setIsUserScrolling] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isRestoring, setIsRestoring] = useState(true);
    const params = useParams();
    const searchParams = useSearchParams();
    const dispatch = useDispatch<AppDispatch>();
    // console.log("showWelcomeModal", showWelcomeModal);

    const {
        sessionData,
        chatAreaData,
        saveAiResponse,
        conversationID,
        streamingReplies,
        selectedProfile,
        userProfiles,
        focusPulse
    } = useSelector((state: RootState) => state.dashboard);
    // console.log("chatAreaData", chatAreaData);


    const profileIdFromUrl = (params?.id as string) || searchParams.get('profileId');

    const profileId = selectedProfile?.id || null;
    const activeUser = selectedProfile;
    const isGeneric = selectedProfile?.is_generic;
    const hasPrakriti = selectedProfile?.prakriti;


    const showcombinedMessage = useMemo(() => {
        const history = chatAreaData.map(msg => ({
            ...msg,
            disableAnimation: true,
            skipInitialAnimation: true
        }));

        const streaming = saveAiResponse.map(msg => ({
            ...msg,
            disableAnimation: msg.disableAnimation ?? false,
            skipInitialAnimation: msg.skipInitialAnimation ?? false
        }));

        const combined = [...history, ...streaming];


        const messageMap = new Map();
        combined.forEach(msg => {
            // Safety: If we are in a New Chat, don't show messages that clearly belong to a stored conversation
            if (!conversationID && msg.conversation_id) return;
            messageMap.set(msg.id, msg);
        });
        return Array.from(messageMap.values());
    }, [chatAreaData, saveAiResponse, conversationID]);




    const isSending = !!conversationID && !!streamingReplies[conversationID] && !streamingReplies[conversationID]?.finished;

    const isMultiLine =
        message.trim().includes("\n") ||
        (textareaRef.current && textareaRef.current.scrollHeight > 40 && message.length > 0);

    useEffect(() => {
        setMessage("");
        if (!conversationID) {
            setIsFirstPrompt(true);
            setIsTyping(false);
            // setMessage("");
        } else {
            setIsFirstPrompt(false);
            setIsUserScrolling(false);
        }
    }, [conversationID]);

    useEffect(() => {
        if (!conversationID) {
            requestAnimationFrame(() => {
                textareaRef.current?.focus();
            });
        }
    }, [conversationID, focusPulse]);

    useEffect(() => {
        const storedactiveConversationID = localStorage.getItem("activeConversationID");
        if (storedactiveConversationID && !conversationID) {
            dispatch(loadConversationMessages(storedactiveConversationID))
                .finally(() => setIsRestoring(false));
        } else {
            setIsRestoring(false);
        }
    }, [])

    useEffect(() => {
        if (sessionData?.user?.user_id) {
            dispatch(fetchUpdatedPrakriti({
                userId: sessionData.user.user_id,
                profileId: selectedProfile?.id,
                isSubProfile: selectedProfile ? selectedProfile.id !== sessionData.user.user_id : false
            }));
        }
    }, [sessionData?.user?.user_id, selectedProfile?.id, dispatch]);

    // Handle profileId from URL
    useEffect(() => {
        if (profileIdFromUrl && userProfiles.length > 0) {
            const profile = userProfiles.find(p => p.id === profileIdFromUrl);

            if (profile && (!selectedProfile || selectedProfile.id !== profileIdFromUrl)) {
                // Clear current conversation data immediately
                dispatch(setSelectedProfile(profile));
                localStorage.setItem("selectedUserProfile", JSON.stringify(profile));

                // // Fetch conversations for this profile
                // if (sessionData?.user?.user_id) {
                //     dispatch(fetchConversations({
                //         userID: sessionData.user.user_id,
                //         profileId: profile.id
                //     }));
                // }
            }
        }
    }, [profileIdFromUrl, userProfiles, selectedProfile, dispatch]); // sessionData?.user?.user_id


    const prevProfileIdRef = useRef<string | null>(null);

    const isAddProfileParam = searchParams.get('addProfile') === 'true';

    useEffect(() => {
        // const addModeFlag = localStorage.getItem("isAddProfileMode") === "true";
        // if (addModeFlag) {
        // const addModeFlag = localStorage.getItem("isAddProfileMode") === "true";
        if (isAddProfileParam) {
            setIsAddMode(true);
            setShowWelcomeModal(true);
            prevProfileIdRef.current = selectedProfile?.id || null;
            return;
        }

        if (sessionData.user) {
            const idChanged = prevProfileIdRef.current !== (selectedProfile?.id || null);
            // Modal logic for existing profiles
            // Don't show for generic profiles OR profiles that already have prakriti
            if (isGeneric || hasPrakriti) {
                if (idChanged) {
                    setShowWelcomeModal(false);
                }
            } else {
                setIsAddMode(false);
                setShowWelcomeModal(true);
            }
        }
        prevProfileIdRef.current = selectedProfile?.id || null;
    }, [sessionData, hasPrakriti, isGeneric, selectedProfile?.id, isAddProfileParam]) //selectedProfile?.prakriti

    const isTrulyFirstPrompt = showcombinedMessage.length === 0 && (!conversationID || isFirstPrompt);

    useEffect(() => {
        if (!textareaRef.current) return;

        const el = textareaRef.current;
        el.style.height = "auto";
        const newHeight = Math.min(el.scrollHeight, 256);
        el.style.height = newHeight + "px";
    }, [message, isTrulyFirstPrompt]);

    useEffect(() => {
        // if (isFirstPrompt) return;
        if (isTrulyFirstPrompt || showcombinedMessage.length === 0 || !conversationID) return;


        //  const lastMessage = showcombinedMessage[showcombinedMessage.length - 1];
        //     /** if (lastMessage?.role === 'assistant' && !isUserScrolling) {
        //          scrollToBottom();

        //      }*/
        //     if (!isUserScrolling) {
        if (showcombinedMessage.length > 0) {
            // Only auto-scroll if AI is sending (streaming) 
            // OR if the user is already at the bottom (!isUserScrolling)
            if (isSending || !isUserScrolling) {
                scrollToBottom();
            }
        }
    }, [showcombinedMessage, isUserScrolling, isTrulyFirstPrompt, isSending, conversationID]); //isFirstPrompt

    useEffect(() => {
        const handleScroll = () => {
            if (!messagesEndRef.current) return;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const isNearBottom = documentHeight - (scrollTop + windowHeight) < 100;
            setIsUserScrolling(!isNearBottom);
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [showcombinedMessage.length]);

    const scrollToBottom = () => {
        // if (showcombinedMessage.length === 0) return;
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
        }, 100);
        setIsUserScrolling(false);
    };

    const handleSendMessage = async () => {
        if (!message.trim()) return;

        try {
            const currentMessage = message;
            setMessage("");

            // Dispatch user message immediately to switch layout and show progress
            dispatch(sendUserMessage({
                id: Date.now() + Math.random(),
                created_at: new Date().toISOString(),
                role: 'user',
                content: currentMessage,
                user_id: sessionData?.user?.user_id,
            }));

            setIsTyping(true);

            let currentConversationId = conversationID;

            if (!conversationID) {
                const { data } = await supabase.from("conversations").insert({
                    user_id: sessionData?.user?.user_id,
                    profile_id: profileId,
                    language: "en",
                }).select();

                if (data && data[0]) {
                    currentConversationId = data[0].id;
                    dispatch(saveConversationId(data[0].id));
                    localStorage.setItem("activeConversationID", data[0].id);
                    dispatch(fetchConversations({
                        userID: sessionData.user.user_id,
                        profileId: profileId
                    }));
                }
            }

            await dispatch(sendQuery({
                conversation_id: currentConversationId,
                user_id: sessionData?.user?.user_id,
                age: CalculateAge(activeUser?.dob || sessionData?.user?.dob).toString(),
                gender: activeUser?.gender || sessionData?.user?.gender,
                profile_id: selectedProfile?.id,
                language: "en",
                question: currentMessage,
            }));

        } catch (error) {
            console.error("Error sending message:", error);
        } finally {
            setIsFirstPrompt(false);
            if (sessionData?.user?.user_id) {
                dispatch(fetchConversations({
                    userID: sessionData.user.user_id,
                    profileId: profileId
                }));
            }
        }
    }

    const handleCitationClick = (citationNumbers: number[], sources: any[]) => {
        const filteredSources = sources.filter((source: any) =>
            citationNumbers.includes(source.citation_id)
        );
        setCurrentCitationSources(filteredSources);
        setSelectedCitation(null);
        setOpenCitationDrawer(true);
    }

    const handleCopy = async (text: string, id: string | number) => { // index: number
        if (typeof navigator === "undefined" || !navigator.clipboard) return;
        try {
            await navigator.clipboard.writeText(text);
            //setCopiedIndex(index);
            setCopiedIndex(id);
            setTimeout(() => setCopiedIndex(null), 2000);
        } catch (err) {
            console.error("Failed to copy text:", err);
        }
    };

    const handleKeyDown = (e: any) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // const parseCitation = (text: string, sources: any[] = []) => {
    //     const regex = /\[cite:\s*([\d,\s]+)\]/g;
    //     const parts: (string | React.ReactNode)[] = [];
    //     let lastIndex = 0;
    //     let match;

    //     while ((match = regex.exec(text)) !== null) {
    //         const index = match.index;
    //         const rawNumbers = match[1];
    //         if (index > lastIndex) {
    //             parts.push(text.slice(lastIndex, index));
    //         }
    //         const citationNumbers = rawNumbers.split(",").map(n => parseInt(n.trim()));
    //         parts.push(
    //             <Button
    //                 key={`cite-${index}`}
    //                 className="mx-1 min-w-6 h-6 text-xs font-medium text-domino dark:text-dark_border transition-all border border-domino dark:border-dark_border rounded-[10px] bg-transparent"
    //                 onPress={() => handleCitationClick(citationNumbers, sources)}
    //             >
    //                 {rawNumbers.replace(/\s/g, '')}
    //             </Button>
    //         );
    //         lastIndex = regex.lastIndex;
    //     }
    //     if (lastIndex < text?.length) {
    //         parts.push(text?.slice(lastIndex));
    //     }
    //     return parts;
    // };

    if (isRestoring) return null;

    return (
        <>
            <section className={`${isTrulyFirstPrompt ? 'pt-20 2xl:pt-[180px]' : 'flex flex-col min-h-screen'} relative max-w-[817px] mx-auto px-4 lg:px-6 xl:px-0`}>
                {showcombinedMessage.length === 0 && (
                    <div className="text-center flex justify-center flex-col items-center mb-10 2xl:mb-[100px]">
                        <Logo className="mb-5" logoClassName="w-[35px] h-[35px]" textClassName="text-xl font-semibold" />
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
                            {!isGeneric && `Hey ${selectedProfile ? formattedName(selectedProfile.name) : formattedName(sessionData?.user?.display_name) || 'there'}! `}
                            <span className="text-gray-500 dark:text-gray-400 font-normal">How can I help you today?</span>
                        </h1>
                    </div>
                )}

                {showcombinedMessage.length > 0 && (
                    <div className="max-w-[817px] mx-auto space-y-3 w-full pt-10 mb-10 2xl:mb-[100px]" >
                        {showcombinedMessage.map((msg, index) => (
                            <div key={msg.id} className={`flex ${msg?.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`flex items-start gap-x-2.5 ${msg?.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    {/* <Image src={msg?.role === 'user' ? Images.profile_pic : Images.logo} alt="user" height={50} width={50} className="w-[25px] h-[25px]" /> */}
                                    {
                                        msg.role === "user" ?
                                            <span className="w-[25px] h-[25px] text-xs font-bold bg-[#6caf3c] text-white rounded-full w-6 h-6 flex items-center justify-center">{getInitials(activeUser?.name)}</span>
                                            :
                                            <Image src={Images.logo} alt="user" height={50} width={50} className="w-[25px] h-[25px]" />
                                    }
                                    <div className={`flex group flex-col ${msg?.role === 'user' ? 'items-end' : 'items-start'}`}>
                                        <div className={`overflow-hidden max-w-[531px] rounded-[12px] p-2.5 ${msg?.role === 'user' ? 'bg-beryl_green/25 dark:bg-beryl_green/30' : 'bg-domino/9 dark:bg-shark'}`}>
                                            {/* <p className="font-medium text-sm/7 text-tuatara dark:text-white break-words">
                                                {msg.role === 'user'
                                                    ? msg.content
                                                    : (msg.answer || msg.content)
                                                        ?
                                                        // parseCitation(msg.answer || msg.content, msg.sources)
                                                        <StreamingText text={msg.answer || msg.content} speed={10} disableAnimation={msg.disableAnimation} >
                                                            {(displayedText) => (
                                                                parseCitation(displayedText, msg.sources)
                                                            )}
                                                        </StreamingText>
                                                        : <span className="text-gray-400 italic flex items-center gap-2">Analyzing your question...</span>
                                                }
                                            </p> */}

                                            {msg.role === 'user' ? (
                                                <p className="font-medium text-sm/7 text-tuatara dark:text-white break-words">
                                                    {msg.content}
                                                </p>
                                            ) : (msg.answer || msg.content) ? (
                                                <StreamingText
                                                    text={msg.answer || msg.content}
                                                    speed={10}
                                                    disableAnimation={msg.disableAnimation}
                                                    skipInitialAnimation={msg.skipInitialAnimation}
                                                    onTypingComplete={() => {
                                                        // Only the latest assistant message should control the global typing state
                                                        if (index === showcombinedMessage.length - 1) {
                                                            setIsTyping(false);
                                                        }
                                                    }}
                                                >
                                                    {(displayedText) => (
                                                        <MarkdownResponse
                                                            content={displayedText}
                                                            sources={msg.sources}
                                                            onCitationClick={handleCitationClick}
                                                        />
                                                    )}
                                                </StreamingText>
                                            ) : (
                                                <span className="text-gray-400 italic flex items-center gap-2 font-medium text-sm/7">
                                                    Analyzing your question...
                                                </span>
                                            )}

                                            {/* {console.log("msg", msg)} */}
                                            {msg.dynamic_questions?.length > 0 && (
                                                <div className="mt-2 flex flex-col gap-2">
                                                    {msg.dynamic_questions.map((q: string, index: number) => (
                                                        <div key={index} className="bg-white dark:bg-dark_border/30 transition-all border border-domino dark:border-dark_border rounded-xl px-3 py-[6px]">
                                                            <p className="font-normal text-sm text-domino dark:text-white">{q}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {(msg.role === 'assistant' && msg.sources?.length > 0) && (
                                                <div className="flex justify-end mt-2">
                                                    <Button
                                                        className="px-2.5 border border-domino dark:border-dark_border transition-all rounded-xl text-xs font-medium text-domino dark:text-dark_border"
                                                        variant="bordered"
                                                        radius="md"
                                                        size="sm"
                                                        onPress={() => {
                                                            setCurrentCitationSources(msg.sources || []);
                                                            setSelectedCitation(null);
                                                            setOpenCitationDrawer(true);
                                                        }}
                                                    >
                                                        Sources: {msg.sources?.length || 0}
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-x-2.5 mt-2.5 group-hover:opacity-100 opacity-0 transition-all">
                                            {/* {msg?.role === 'user' && (
                                                // <Image src={Images.rename} alt="rename" height={20} width={20} className="w-[14px] h-[14px]" />
                                                <Pencil size={14} className="text-jumbo dark:text-dark_border" />
                                            )} */}
                                            <div className="h-[14px] flex items-center">

                                                {copiedIndex === msg.id ?
                                                    // <p className="text-xs text-green-500 font-normal">Copied !</p> :
                                                    <span className="text-xs text-green-500 font-normal">Copied !</span> :
                                                    // <Image
                                                    //     src={Images.copy}
                                                    //     alt="copy"
                                                    //     height={20}
                                                    //     width={20}
                                                    //     className="w-[14px] h-[14px] cursor-pointer"
                                                    //     onClick={() => handleCopy(msg?.content || msg?.answer, index)}
                                                    // />
                                                    <Copy size={14} className="text-jumbo dark:text-dark_border cursor-pointer" onClick={() => handleCopy(msg?.content || msg?.answer, msg.id)} />
                                                }
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div ref={messagesEndRef} className="h-0 w-full" />
                {/* <section className={`${!isTrulyFirstPrompt ? "sticky bottom-[39px] 2xl:bottom-[59px] w-full mt-auto pb-1 dark:pb-0 z-50" : ""} bg-white dark:bg-dark_primary transition-colors`}> */}
                <section className={`${!isTrulyFirstPrompt ? "sticky bottom-[var(--footer-h)] w-full mt-auto z-50 pb-1 dark:pb-0" : ""} bg-white dark:bg-dark_primary transition-colors`}>
                    <div className={`${(isSending || isTyping) ? "cursor-not-allowed" : "cursor-default"} shadow-md relative bg-pampas dark:bg-[#2C2C31] transition-colors max-w-[817px] mx-auto rounded-[24px] overflow-hidden ${(isTrulyFirstPrompt) ? "pb-13" : isMultiLine ? "pb-13" : "pr-20 py-2"}`}>
                        <div className="overflow-y-auto- max-h-64">
                            <Textarea
                                ref={textareaRef}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask me anything about ayurveda.."
                                variant="bordered"
                                size="lg"
                                radius="none"
                                isDisabled={isSending || isTyping}
                                rows={isTrulyFirstPrompt ? 3 : isMultiLine ? 3 : 1}
                                classNames={{
                                    base: `w-full shadow-none transition-colors !placeholder:text-domino`,
                                    inputWrapper: `border-0 bg-pampas dark:bg-[#2C2C31] transition-colors shadow-none text-domino dark:text-white`,
                                    input: `p-[5px]`,
                                }}
                            />
                        </div>

                        <section className={`absolute right-3 flex items-center gap-2 ${isTrulyFirstPrompt ? "bottom-3" : isMultiLine ? "bottom-3" : "top-1/2 -translate-y-1/2"}`}>
                            {/* <Button isIconOnly disableRipple disableAnimation className="p-0 m-0 bg-transparent shadow-none" isDisabled={isSending || isTyping}>
                                <Image src={Images.microphone} alt="send" className="w-3 h-[15px]" />
                            </Button> */}
                            <Button
                                isLoading={isSending || isTyping}
                                isDisabled={isSending || !message.trim() || isTyping}
                                onPress={handleSendMessage}
                                isIconOnly
                                className="p-0 m-0 shadow-none bg-sushi text-white rounded-full " >
                                <Image src={Images.send} alt="send" className="w-[14px] h-[14px]" />
                            </Button>
                        </section>
                    </div>
                </section>
            </section>
            {openCitationDrawer && (
                <CitationDrawer
                    isOpen={openCitationDrawer}
                    onClose={() => setOpenCitationDrawer(false)}
                    citationNumber={selectedCitation}
                    sources={currentCitationSources}
                />
            )}

            {showWelcomeModal &&
                <WelcomeModal isAddMode={isAddMode} isOpen={showWelcomeModal} onClose={() => setShowWelcomeModal(false)} />
            }
        </>
    )
}
