'use client';
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
    TableColumn,
    Checkbox,
    Popover,
    PopoverTrigger,
    PopoverContent,
    Button,
    Input,
    Form,
    Divider
} from "@heroui/react";
import Image from "next/image";
import { Images } from "@/constants";
import { useState } from "react";
import { Copy, Eye, Pencil, Search, Trash2 } from "lucide-react";

const rows = [
    { key: "1", name: "Ayurveda.pdf", role: "May 09, 2025", status: "XYZ" },
    { key: "2", name: "Ayurveda.pdf", role: "May 09, 2025", status: "XYZ" },
    { key: "3", name: "Ayurveda.pdf", role: "May 09, 2025", status: "XYZ" },
    { key: "4", name: "Ayurveda.pdf", role: "May 09, 2025", status: "XYZ" },
];

const columns = [
    { key: "name", label: "Document" },
    { key: "role", label: "Uploaded On" },
    { key: "status", label: "Uploaded By" },
];

export default function LibraryTab() {
    const [openRow, setOpenRow] = useState<string | null>(null);

    const handleRowClick = (key: string) => {
        setOpenRow((prev) => (prev === key ? null : key));
    };

    return (
        <section className="relative">
            <Form className='flex flex-col my-5 max-w-[220px]'>
                <Input
                    placeholder='Search...'
                    type='text'
                    variant='bordered'
                    radius='md'
                    size='md'
                    classNames={{
                        label: "text-tuatara dark:text-white font-medium text-sm",
                        input: "font-normal text-sm",
                        inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    }}
                    startContent={<Search size={20} className="text-jumbo dark:text-dark_border" />}
                />
            </Form>
            <section className="w-full">
                <Table
                    aria-label="Library table"
                    selectionMode="none"
                    classNames={{
                        base: "!bg-transparent shadow-none border-none max-h-[200PX] overflow-y-auto",
                        wrapper: "!bg-transparent shadow-none border-none rounded-none",
                        table: "!bg-transparent",
                        th: "text-tuatara dark:text-white font-normal text-sm border-b border-domino dark:border-dark_border !bg-transparent",
                        td: "text-tuatara dark:text-white font-normal text-sm border-b border-domino/50 dark:border-dark_border/50 !bg-transparent",
                        tr: "!bg-transparent hover:!bg-transparent data-[selected=true]:!bg-transparent",
                    }}
                    removeWrapper
                >
                    <TableHeader columns={columns}>
                        {(column) => (
                            <TableColumn key={column.key} align="center">
                                {column.label}
                            </TableColumn>
                        )}
                    </TableHeader>
                    <TableBody items={rows}>
                        {(item) => (
                            <TableRow
                                key={item.key}
                                className="cursor-pointer"
                                onClick={() => handleRowClick(item.key)}
                            >
                                {columns.map((col) => (
                                    <TableCell key={col.key}>
                                        {col.key === "name" ? (
                                            <>
                                                <Popover isOpen={openRow === item.key} onOpenChange={() => setOpenRow(null)} placement="right-start">
                                                    <PopoverTrigger>
                                                        <div className="absolute inset-0" />
                                                    </PopoverTrigger>

                                                    <PopoverContent className="shadow-sm p-0 z-[9999]">
                                                        <section className="bg-white dark:bg-gray-800 px-4 py-2 rounded-2xl">
                                                            <ul className="flex flex-col">
                                                                <li>
                                                                    <Button
                                                                        disableRipple
                                                                        disableAnimation
                                                                        radius="none"
                                                                        className="flex bg-transparent items-center justify-start gap-3 p-0"
                                                                    >
                                                                        <Eye size={16} className="text-jumbo dark:text-dark_border" />
                                                                        <p className="text-sm text-tuatara dark:text-white">View</p>
                                                                    </Button>
                                                                </li>

                                                                <li>
                                                                    <Button
                                                                        disableRipple
                                                                        disableAnimation
                                                                        radius="none"
                                                                        className="flex bg-transparent items-center justify-start gap-3 p-0"
                                                                    >
                                                                        <Copy size={16} className="text-jumbo dark:text-dark_border" />
                                                                        <p className="text-sm text-tuatara dark:text-white">Replace</p>
                                                                    </Button>
                                                                </li>

                                                                <li>
                                                                    <Button
                                                                        disableRipple
                                                                        disableAnimation
                                                                        radius="none"
                                                                        className="flex bg-transparent items-center justify-start gap-3 p-0"
                                                                    >
                                                                        <Pencil size={16} className="text-jumbo dark:text-dark_border" />
                                                                        <p className="text-sm text-tuatara dark:text-white">Rename</p>
                                                                    </Button>
                                                                </li>

                                                                <Divider />

                                                                <li>
                                                                    <Button
                                                                        disableRipple
                                                                        disableAnimation
                                                                        radius="none"
                                                                        className="flex bg-transparent items-center justify-start gap-3 p-0"
                                                                    >
                                                                        <Trash2 size={16} className="text-coral_red" />
                                                                        <p className="text-sm text-coral_red">Delete</p>
                                                                    </Button>
                                                                </li>
                                                            </ul>
                                                        </section>
                                                    </PopoverContent>
                                                </Popover>

                                                <div className="flex items-center gap-x-2">
                                                    <Checkbox
                                                        color='success'
                                                        classNames={{ icon: "text-white" }}
                                                        onClick={() => handleRowClick(item.key)}>
                                                        <p className="flex gap-x-2 items-center text-sm font-normal text-domino dark:text-gray-400 leading-none">
                                                            <Image src={Images.pdf} alt="pdf" className="w-[23px] h-[23px]" />
                                                            {item.name}
                                                        </p>
                                                    </Checkbox>
                                                </div>
                                            </>
                                        ) : col.key === "role" ? (
                                            item.role
                                        ) : (
                                            item.status
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </section>
        </section>
    );
}