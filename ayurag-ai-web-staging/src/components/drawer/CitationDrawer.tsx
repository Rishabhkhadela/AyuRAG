import { Images } from "@/constants";
import { Button, Divider, Drawer, DrawerBody, DrawerContent, DrawerFooter, DrawerHeader } from "@heroui/react";
import Image from "next/image";

interface CitationDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    citationNumber: number | null;
    sources: any[];
}

export const CitationDrawer = ({ isOpen, onClose, citationNumber, sources }: CitationDrawerProps) => {
    // Find the citation where citation_id matches the clicked citation number
    const citation = citationNumber !== null && sources.length > 0
        ? sources.find((source: any) => source.citation_id === citationNumber)
        : null;

    // Determine if we're showing all sources or a specific citation
    const showAllSources = citationNumber === null && sources.length > 0;

    return (
        <Drawer className="max-w-[455px]" isOpen={isOpen} onOpenChange={onClose}>
            <DrawerContent className="p-6 bg-white dark:bg-dark_secondary">
                {(close) => (
                    <>
                        <DrawerHeader className="flex flex-col p-0">
                            <h3 className="font-medium text-xl text-tuatara dark:text-white mb-1">{showAllSources ? 'All Sources' : `Citation Details`}</h3>
                            <p className="text-sm font-normal text-domino dark:text-dark_border">Here’s the all resources mentioned in the answer</p>
                        </DrawerHeader>

                        <DrawerBody id='style-7' className="scrollbar p-0">
                            {showAllSources ? (
                                <div className="text-tuatara dark:text-white pr-5">

                                    {sources.map((source: any, index: number) => (
                                        <section key={index} className="flex gap-x-2.5 border-b dark:border-dark_border/50 border-domino/50 py-6 last:border-b-0 ">
                                            <p className="border-l border-sushi" />
                                            <div className="space-y-2.5">
                                                <p className="font-medium text-sm">Citation ID  :  {source.citation_id}</p>
                                                <p className="font-medium text-sm flex items-center">Book  :  <span className="font-normal flex items-center ml-2"><Image src={Images.pdf} alt="book" width={50} height={50} className="h-5 w-[14px] mr-[3px]" /> {source.book_name}</span></p>
                                                <p className="font-medium text-sm">Chapter  :  {source.chapter}</p>
                                                <p className="font-medium text-sm">Page No  :  {source.page_number}</p>
                                                {source.content && (
                                                    <div>
                                                        <p className="font-medium text-sm">Content:</p>
                                                        <p className="mt-1 text-sm">{source.content}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </section>
                                    ))}
                                </div>
                            ) : !citation ? (
                                <p className="text-tuatara dark:text-white">No details available for citation {citationNumber}.</p>
                            ) : (
                                <section className="flex gap-x-2.5 border-b border-domino/50 dark:border-dark_border/50 py-6 last:border-b-0 ">
                                    <p className="border-l border-sushi" />
                                    <div className="space-y-2.5 text-tuatara dark:text-white">
                                        <p className="font-medium text-sm">Citation ID: {citation.citation_id}</p>
                                        <p className="font-medium text-sm flex items-center">Book: <Image src={Images.pdf} alt="book" width={50} height={50} className="h-5 w-[14px] mr-[3px]" /> {citation.book_name}</p>
                                        <p className="font-medium text-sm">Chapter: {citation.chapter}</p>
                                        <p className="font-medium text-sm">Page No: {citation.page_number}</p>
                                        {citation.content && (
                                            <div>
                                                <p className="font-medium text-sm">Content:</p>
                                                <p className="mt-1 text-sm">{citation.content}</p>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            )}
                        </DrawerBody>
                        {/* 
                        <DrawerFooter>
                            <Button color="danger" variant="light" onPress={close}>
                                Close
                            </Button>
                        </DrawerFooter> */}
                    </>
                )}
            </DrawerContent>
        </Drawer>
    );
};
