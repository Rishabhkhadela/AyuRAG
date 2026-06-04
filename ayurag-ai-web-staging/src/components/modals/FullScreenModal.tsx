"use client";

import { useEffect } from "react";
import { Modal, ModalContent, useDisclosure } from "@heroui/react";

export default function FullScreenModal() {
    const { isOpen, onOpen, onClose } = useDisclosure();

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;

            if (width < 1014) {
                onOpen();
            }
            else if (width > 1024) {
                onClose();
            }
        };

        handleResize();

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, [onOpen, onClose]);

    return (
        <Modal size="full" isOpen={isOpen} onClose={onClose} hideCloseButton={true} isDismissable={false} classNames={{
            base: "z-[9999] fixed w-screen h-screen",
        }}>
            <ModalContent>
                <div className="w-full h-full p-10 text-center flex items-center justify-center">
                    <h1 className="text-black dark:text-white text-3xl font-bold">Desktop View Only</h1>
                </div>
            </ModalContent>
        </Modal>
    );
}