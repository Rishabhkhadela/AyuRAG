'use client'
import { Input } from '@heroui/react'
import { Search } from 'lucide-react'

const SideBarFooter = ({ searchQuery, setSearchQuery }: { searchQuery: string, setSearchQuery: (query: string) => void }) => {
    return (
        <section className="relative flex items-center mx-3">
            <Input
                placeholder="Search"
                type="text"
                radius="none"
                variant="bordered"
                classNames={{
                    base: "bg-transparent !text-tuatara",
                    input: "pr-12 text-sm font-medium text-tuatara dark:text-white bg-transparent placeholder:text-black dark:placeholder:text-white",
                    inputWrapper: "text-tuatara dark:text-white bg-transparent shadow-none border-none",
                }}
                value={searchQuery}
                onValueChange={setSearchQuery}
                startContent={<Search size={16} className="text-jumbo dark:text-dark_border" />}
            />

            {/* <span className="absolute right-3 flex items-center shrink-0 font-medium text-sm leading-none text-jumbo rounded px-[7px] py-[5px] bg-athens_gray">
                ⌘ K
            </span> */}
        </section>
    )
}

export default SideBarFooter
