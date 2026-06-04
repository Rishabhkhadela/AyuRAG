import { changePwd } from "@/slices/Auth/AuthSlice";
import { AppDispatch, RootState } from "@/store/store";
import { addToast, Button, Form, Input } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { z } from "zod";

type SecurityTabProps = {
    onSubmitRef?: React.MutableRefObject<(() => void) | null>;
    onSuccess?: () => void;
};

const schema = z
    .object({
        oldPassword: z.string().min(1, "Old password is required."),
        newpassword: z.string().min(8, "Password must be at least 8 characters.").min(1, "New password is required."),
        confirmPassword: z.string().min(1, "Confirm password is required."),
    })
    .refine((data) => data.newpassword === data.confirmPassword, {
        message: "New password & confirm password do not match.",
        path: ["confirmPassword"],
    });

export default function SecurityTab({ onSubmitRef, onSuccess }: SecurityTabProps) {
    const dispatch = useDispatch<AppDispatch>();

    const [isOldPasswordVisible, setIsOldPasswordVisible] = useState(false);
    const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
    const [isConfirmVisible, setIsConfirmVisible] = useState(false);
    const { sessionData } = useSelector((state: RootState) => state.dashboard);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            oldPassword: "",
            newpassword: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: any) => {
        const payload = {
            access_token: sessionData.session.session.access_token,
            email: sessionData.user.email,
            old_password: data.oldPassword,
            new_password: data.newpassword,
        }
        try {
            const response = await dispatch(changePwd(payload)).unwrap();
            addToast({
                title: "Success",
                description: response.status_message,
                color: "success",
                variant: "bordered",
            });
            reset();
            onSuccess?.();
        } catch (error: any) {
            addToast({
                title: "Error",
                description: error,
                color: "danger",
                variant: "bordered",
            });
        }

    }

    if (onSubmitRef) {
        onSubmitRef.current = handleSubmit(onSubmit);
    }

    return (
        <>
            <Form className='flex flex-col !gap-0 max-w-[393px] space-y-5' onSubmit={handleSubmit(onSubmit)}>
                <article className='relative mt-10 w-full'>{/* max-w-max */}
                    <Input
                        label='Old Password'
                        labelPlacement={"outside-top"}
                        placeholder='Enter your old password'
                        type={isOldPasswordVisible ? "text" : "password"}
                        variant='bordered'
                        radius='md'
                        endContent={
                            <Button
                                isIconOnly
                                disableRipple
                                disableAnimation
                                radius="none"
                                className="flex bg-transparent items-center p-0 m-0 min-w-0 w-max"
                                onPress={() => setIsOldPasswordVisible(!isOldPasswordVisible)}
                            >
                                {!isOldPasswordVisible ? (
                                    <Eye size={16} className="text-jumbo dark:text-dark_border" />
                                ) : (
                                    <EyeOff size={16} className="text-jumbo dark:text-dark_border" />
                                )}
                            </Button>
                        }
                        classNames={{
                            label: "text-black dark:text-white font-medium text-sm",
                            input: `${!isOldPasswordVisible && watch("oldPassword")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"}`,
                            inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                        {...register("oldPassword")}
                        onKeyDown={(e) => {
                            if (e.key === " ") {
                                e.preventDefault();
                            }
                        }}
                    />
                    {/* <p className='text-xs font-normal text-jumbo dark:text-gray-400 leading-none mt-2 mb-3'>Password should be at least 8 characters</p> */}
                </article>
                {errors.oldPassword && (
                    <p className="text-red-500 text-[12px]">{errors.oldPassword.message}</p>
                )}
                <article className='relative w-full'>{/* max-w-max */}
                    <Input
                        label='New Password'
                        labelPlacement={"outside-top"}
                        placeholder='Enter your new password'
                        type={isNewPasswordVisible ? "text" : "password"}
                        variant='bordered'
                        radius='md'
                        classNames={{
                            label: "text-black dark:text-white font-medium text-sm",
                            input: `${!isNewPasswordVisible && watch("newpassword")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"}`,
                            inputWrapper: "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                        endContent={
                            <Button
                                isIconOnly
                                disableRipple
                                disableAnimation
                                radius="none"
                                className="flex bg-transparent items-center p-0 m-0 min-w-0 w-max"
                                onPress={() => setIsNewPasswordVisible(!isNewPasswordVisible)}
                            >
                                {!isNewPasswordVisible ? (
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
        </>
    );
}
