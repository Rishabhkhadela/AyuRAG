'use client';
import { addToast, Button, Checkbox, Form, Input } from '@heroui/react'
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from "zod";
import SignInSwiper from '@/components/sign-in/SignInSwiper';
import Logo from '@/components/ui/Logo';
import Image from 'next/image';
import { Images } from '@/constants';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store/store';
import { resetPwd } from '@/slices/Auth/AuthSlice';
import { Eye, EyeOff, MoveLeft } from 'lucide-react';

const schema = z
    .object({
        password: z.string().min(8, "Password must be at least 8 characters.").min(1, "Password is required."),
        confirmPassword: z.string().min(1, "Confirm password is required."),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });

const ResetPassword = () => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmVisible, setIsConfirmVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const searchParams = useSearchParams();
    const access_token = searchParams.get("access_token");
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        const formData = {
            access_token: access_token,
            new_password: data.password,
        }

        try {
            const response = await dispatch(resetPwd(formData)).unwrap();
            if (response.status_code === 200) {
                addToast({
                    title: "Success",
                    description: response.status_message,
                    color: "success",
                    variant: "bordered",
                });
                router.push("/sign-in");
            }


        } catch (error: any) {
            addToast({
                title: "Error",
                description: error,
                color: "danger",
                variant: "bordered",
            });
        } finally {
            setIsLoading(false);
        }

        setIsLoading(false);
    };


    return (
        <main className="xl:container mx-auto px-4 md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-x-10 xl:gap-x-20 min-h-screen items-center">
            <section className="lg:col-span-4 min-h-screen flex flex-col">
                {/* TOP — LOGO */}
                <div className="pt-5 2xl:pt-[50px]">
                    <Logo
                        className=""
                        logoClassName="w-10 h-10 2xl:w-[50px] 2xl:h-[50px]"
                        textClassName="text-2xl 2xl:text-text-[25px] font-semibold"
                    />
                </div>

                <div className="flex-1 flex flex-col justify-center">
                    <figure className="mb-3">
                        <h1 className="text-3xl 2xl:text-[30px] font-semibold text-tuatara leading-[40px] dark:text-gray-100 mb-2">
                            Reset Password
                        </h1>
                        <p className="text-sm font-normal text-domino dark:text-dark_border">
                            Set a new secure password
                        </p>
                    </figure>
                    <Form className='flex flex-col !gap-0' onSubmit={handleSubmit(onSubmit)}>

                        <article className='relative w-full mb-3'>
                            <Input
                                label='Set New Password'
                                labelPlacement={"outside-top"}
                                placeholder='Enter your password'
                                type={isPasswordVisible ? "text" : "password"}
                                variant='bordered'
                                radius='md'
                                size='md'
                                endContent={
                                    <Button
                                        isIconOnly
                                        disableRipple
                                        disableAnimation
                                        radius="none"
                                        className="flex bg-transparent items-center p-0 m-0"
                                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                                    >
                                        {!isPasswordVisible ? (
                                            <Eye size={16} className="text-jumbo dark:text-dark_border" />
                                        ) : (
                                            <EyeOff size={16} className="text-jumbo dark:text-dark_border" />
                                        )}
                                    </Button>
                                }
                                classNames={{
                                    label: "text-black dark:text-white font-medium text-sm",
                                    input: `${!isPasswordVisible && watch("password")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"} tracking-wider`,
                                    inputWrapper:
                                        "text-domino border border-domino hover:border-sushi focus-within:border-sushi dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                                }}
                                {...register("password")}
                                onKeyDown={(e) => {
                                    if (e.key === " ") {
                                        e.preventDefault();
                                    }
                                }}
                            />
                            <p className='text-[10px] font-normal text-jumbo dark:text-dark_border/50 leading-none mt-2'>
                                Password should be at least 8 characters
                            </p>
                        </article>
                        {errors.password && (
                            <p className="text-red-500 text-[12px]">{errors.password.message}</p>
                        )}

                        <Input
                            label='ConfirmPassword'
                            labelPlacement={"outside-top"}
                            placeholder='Enter your confirm password'
                            type={isConfirmVisible ? "text" : "password"}
                            variant='bordered'
                            radius='md'
                            size='md'
                            endContent={
                                <Button
                                    isIconOnly
                                    disableRipple
                                    disableAnimation
                                    radius="none"
                                    className="flex bg-transparent items-center p-0 m-0"
                                    onPress={() => setIsConfirmVisible(!isConfirmVisible)}
                                >
                                    {!isConfirmVisible ? (
                                        <Eye size={16} className="text-jumbo dark:text-dark_border" />
                                    ) : (
                                        <EyeOff size={16} className="text-jumbo dark:text-dark_border" />
                                    )}
                                </Button>
                            }
                            classNames={{
                                label: "text-black dark:text-white font-medium text-sm",
                                input: `${!isConfirmVisible && watch("confirmPassword")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"} tracking-wider`,
                                inputWrapper:
                                    "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                            }}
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
                        <Button
                            type='submit'
                            fullWidth
                            radius='full'
                            size='md'
                            className="my-2 shadow-sm bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 py-2"
                            disabled={isLoading}
                            isLoading={isLoading}
                        >
                            {isLoading ? "Updating Password" : "Set Password"}
                        </Button>

                        {/* <div className="flex items-center gap-1 text-sm">
                            <Checkbox
                                defaultSelected
                                color='success'
                                classNames={{ icon: "text-white" }}
                            />
                            <span className='text-sm font-normal text-black dark:text-gray-400 leading-none'>I agree to</span>
                            <Link href="/terms-of-use" className='text-sushi hover:underline ml-1'>
                                Terms of Use
                            </Link>
                            <span className='text-black dark:text-gray-400'>&</span>
                            <Link href="/privacy-policy" className='text-sushi hover:underline ml-1'>
                                Privacy Policy
                            </Link>
                        </div> */}
                    </Form>
                </div>

                <div className="pb-5 2xl:pb-[50px]">
                    <p className="text-center text-sm font-medium leading-none flex justify-center">
                        <Link href="/sign-in" className='text-domino dark:text-dark_border hover:underline transition-all duration-300 flex items-center gap-2.5'>
                            <MoveLeft size={18} className="text-domino dark:text-dark_border" /> Back to Sign in
                        </Link>
                    </p>
                </div>
            </section>
            <section className="col-span-8 h-screen overflow-hidden py-5 2xl:py-[50px]">
                <SignInSwiper />
            </section>
        </main>
    )
}

export default ResetPassword
