'use client';
import { Images } from '@/constants';
import { supabase } from '@/lib/SupabaseClient';
import { addToast, Button, Checkbox, Form, Input, InputOtp } from '@heroui/react'
import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from "zod";
import SignInSwiper from '@/components/sign-in/SignInSwiper';
import Logo from '@/components/ui/Logo';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store/store';
import { forgotPassword } from '@/slices/Auth/AuthSlice';
import { MoveLeft } from 'lucide-react';

const schema = z
    .object({
        email: z.email("Invalid email").min(1, "Email is required"),
    })

const page = () => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (formData: any) => {
        setIsLoading(true);

        try {
            const res = await dispatch(forgotPassword(formData.email)).unwrap();
            addToast({
                title: "Success",
                description: res.status_message,
                color: "success",
                variant: "bordered",
            });
            router.push(`/otp?email=${encodeURIComponent(formData.email)}`);
        } catch (error: any) {
            addToast({
                title: "Error",
                description: error,
                color: "danger",
                variant: "bordered",
            });
        }
        finally {
            setIsLoading(false);
        }

    }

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
                        <p className="text-sm font-normal text-domino dark:text-gray-400">
                            Forgot your password? Please enter your email and we will send you a 6-digit code
                        </p>
                    </figure>
                    <Form className='flex flex-col !gap-0' onSubmit={handleSubmit(onSubmit)}>
                        <Input
                            label='Email'
                            labelPlacement={"outside-top"}
                            placeholder='Enter your email'
                            type='text'
                            variant='bordered'
                            radius='md'
                            size='md'
                            classNames={{
                                label: "text-black dark:text-white font-medium text-sm",
                                input: "font-normal text-sm",
                                inputWrapper: `text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi`,
                            }}
                            {...register("email")}
                        />
                        {errors.email && (
                            <p className="text-red-500 text-[12px]">{errors.email.message}</p>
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
                            {isLoading ? "Sending Code..." : "Get 6-Digit Code"}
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

export default page
