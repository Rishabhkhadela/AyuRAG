'use client';
import { supabase } from '@/lib/SupabaseClient';
import { addToast, Button, Checkbox, Form, Input, InputOtp } from '@heroui/react'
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
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store/store';
import { forgotPassword, verifyOTP } from '@/slices/Auth/AuthSlice';
import { MoveLeft } from 'lucide-react';

const schema = z
    .object({
        otp: z.string().min(6, "Invalid OTP").min(1, "OTP is required"),
    })

const OtpClient = () => {
    const [isOtpVisible, setIsOtpVisible] = useState(true);
    const [otpValue, setOtpValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const searchParams = useSearchParams();
    const email = searchParams.get("email");

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            otp: "",
        },
    });


    const onSubmit = async () => {
        setIsLoading(true);
        const payload = {
            otp: otpValue,
            email: email,
        }
        try {
            const res = await dispatch(verifyOTP(payload)).unwrap();
            addToast({
                title: "Success",
                description: res.status_message,
                color: "success",
                variant: "bordered",
            });
            router.push(`/reset-password?access_token=${res.data.access_token}`);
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
        setIsOtpVisible(true);
    }

    const handleResendPassword = async () => {
        try {
            const res = await dispatch(forgotPassword(email)).unwrap();
            addToast({
                title: "Success",
                description: res.status_message,
                color: "success",
                variant: "bordered",
            });
        } catch (error: any) {
            addToast({
                title: "Error",
                description: error,
                color: "danger",
                variant: "bordered",
            });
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
                    <figure className="mb-1">
                        <h1 className="text-3xl 2xl:text-[30px] font-semibold text-tuatara leading-[40px] dark:text-gray-100 mb-2">
                            Enter 6-Digit Code
                        </h1>
                        <p className="text-sm font-normal text-domino dark:text-gray-400">
                            We’ve sent a code to {email}
                        </p>
                    </figure>
                    <Form className='flex flex-col !gap-0' onSubmit={handleSubmit(onSubmit)}>

                        {isOtpVisible && (
                            <InputOtp
                                length={6}
                                size="md"
                                radius="lg"
                                variant="bordered"
                                disableAnimation={true}
                                classNames={{
                                    segmentWrapper: "gap-4",
                                    segment: [
                                        "relative bg-white dark:bg-dark_border/15 font-normal text-sm",
                                        "h-10",
                                        "w-10",
                                        "border",
                                        "border-domino",
                                        "dark:border-dark_border",
                                        "data-[active=true]:border-sushi dark:data-[active=true]:border-sushi",
                                        "data-[active=true]:bg-transparent dark:data-[active=true]:bg-transparent",
                                    ],
                                }}
                                {...register("otp")}
                                onValueChange={setOtpValue}
                            />
                        )}

                        {errors.otp && (
                            <p className="text-red-500 text-[12px]">{errors.otp.message}</p>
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
                            {isLoading ? "Continue..." : "Continue"}
                        </Button>

                        <div className="flex items-center gap-x-2.5 mb-2">
                            <p className='text-domino dark:text-dark_border font-medium text-sm'>Didn't receive a code?</p>
                            <Button
                                onPress={handleResendPassword}
                                className="p-0 m-0 shadow-none bg-transparent min-w-max h-[18px] rounded-none" >
                                <p className="text-sushi font-medium text-sm underline">Resend</p>
                            </Button>
                        </div>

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
                        <Link href="/forgot-password" className='text-domino dark:text-dark_border hover:underline transition-all duration-300 flex items-center gap-2.5'>
                            <MoveLeft size={18} className="text-domino dark:text-dark_border" /> Change mail ?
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

export default OtpClient
