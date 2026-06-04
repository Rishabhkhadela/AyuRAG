import { Button, Form, Input } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type SetPasswordProps = {
    onSubmitRef?: React.MutableRefObject<(() => void) | null>;
    // onSuccess?: () => void;
};

const schema = z
    .object({
        newpassword: z.string().min(1, "New password is required.").min(8, "Password must be at least 8 characters."),
        confirmPassword: z.string().min(1, "Confirm password is required."),
    })
    .refine((data) => data.newpassword === data.confirmPassword, {
        message: "New password & confirm password do not match.",
        path: ["confirmPassword"],
    });

export default function SetPassword({ onSubmitRef }: SetPasswordProps) {
    const [isSetNewPassword, setIsSetNewPassword] = useState<boolean>(false);
    const [isConfirmVisible, setIsConfirmVisible] = useState<boolean>(false);


    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            newpassword: "",
            confirmPassword: "",
        },
    });

    const onSubmit = (data: any) => {
        console.log("onSubmit data", data);
    }

    if (onSubmitRef) {
        onSubmitRef.current = handleSubmit(onSubmit);
    }
    return (
        <Form className='flex flex-col !gap-0 max-w-[393px] space-y-5'
            onSubmit={handleSubmit(onSubmit)}
        >
            <h1 className='font-medium text-domino dark:text-gray-400 leading-none mt-5'>Set your password</h1>
            <article className='relative w-full'>{/* max-w-max */}
                <Input
                    label='New Password'
                    labelPlacement={"outside-top"}
                    placeholder='Enter your new password'
                    type={isSetNewPassword ? "text" : "password"}
                    variant='bordered'
                    radius='md'
                    classNames={{
                        label: "text-black dark:text-white font-medium text-sm",
                        input: `${!isSetNewPassword && watch("newpassword")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"}`,
                        inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    }}
                    endContent={
                        <Button
                            isIconOnly
                            disableRipple
                            disableAnimation
                            radius="none"
                            className="flex bg-transparent items-center p-0 m-0 min-w-0 w-max"
                            onPress={() => setIsSetNewPassword(!isSetNewPassword)}
                        >
                            {!isSetNewPassword ? (
                                <Eye size={16} className="text-jumbo dark:text-dark_border" />
                            ) : (
                                <EyeOff size={16} className="text-jumbo dark:text-dark_border" />
                            )}
                        </Button>
                    }
                    {...register("newpassword")}
                    onKeyDown={(e) => {
                        if (e.key === " ") {
                            e.preventDefault();
                        }
                    }}
                />
                <p className='text-xs font-normal text-jumbo dark:text-gray-400 leading-none mt-2'>Password should be at least 8 characters</p>
                {/* mb-3 */}
            </article>
            {errors.newpassword && (
                <p className="text-red-500 text-[12px]">{errors.newpassword.message}</p>
            )}
            <article className='relative w-full'>{/* max-w-max */}
                <Input
                    label='Confirm Password'
                    labelPlacement={"outside-top"}
                    placeholder='Please confirm your password'
                    type={isConfirmVisible ? "text" : "password"}
                    variant='bordered'
                    radius='md'
                    classNames={{
                        label: "text-black dark:text-white font-medium text-sm",
                        input: `${!isConfirmVisible && watch("confirmPassword")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"}`,
                        inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    }}
                    endContent={
                        <Button
                            isIconOnly
                            disableRipple
                            disableAnimation
                            radius="none"
                            className="flex bg-transparent items-center p-0 m-0 min-w-0 w-max"
                            onPress={() => setIsConfirmVisible(!isConfirmVisible)}
                        >
                            {!isConfirmVisible ? (
                                <Eye size={16} className="text-jumbo dark:text-dark_border" />
                            ) : (
                                <EyeOff size={16} className="text-jumbo dark:text-dark_border" />
                            )}
                        </Button>
                    }
                    {...register("confirmPassword")}
                    onKeyDown={(e) => {
                        if (e.key === " ") {
                            e.preventDefault();
                        }
                    }}
                />
                {errors.confirmPassword && (
                    <p className="text-red-500 text-[12px]">{errors.confirmPassword.message}</p>
                )}
            </article>
        </Form>
    )

}