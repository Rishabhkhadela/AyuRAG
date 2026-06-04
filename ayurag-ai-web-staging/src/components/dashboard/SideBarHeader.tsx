import { Button } from '@heroui/react'
import React from 'react'
import Logo from '../ui/Logo'
import { PanelRight, Plus } from 'lucide-react'

const SideBarHeader = ({ setIsSidebarOpen, handleNewChat }: { setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>, handleNewChat: () => void }) => {
    return (
        <section className="px-4">
            <article className="flex items-center justify-between mb-10">
                <Logo logoClassName="w-[35px] h-[35px]" textClassName="text-xl font-semibold" />
                <Button
                    isIconOnly
                    disableRipple
                    disableAnimation
                    className="p-0 m-0 bg-transparent shadow-none max-w-0 w-max h-max"
                    onPress={() => setIsSidebarOpen(false)}>
                    <PanelRight size={16} className="text-tuatara dark:text-white" />
                </Button>
            </article>
            <Button startContent={<Plus size={16} className="text-alabaster" />} fullWidth radius='full' size='md' className="mb-5 flex items-center gap-x-2 shadow-sm bg-sushi transition-all duration-300" onPress={handleNewChat}>
                <p className='font-medium text-sm text-alabaster'>New Chat</p>
            </Button>
        </section>
    )
}

export default SideBarHeader