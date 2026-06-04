'use client'
import { supabase } from '@/lib/SupabaseClient';
import { addToast, Button, Checkbox, Form, Input } from '@heroui/react'
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from "zod";

import { useDispatch, useSelector } from 'react-redux';
import { fetchSession } from '@/slices/Dashboard/DashboardSlice';
import { AppDispatch, RootState } from '@/store/store';
import { clearSigninFormData, saveSigninFormData } from '@/slices/Auth/AuthSlice';
import { Eye, EyeOff } from 'lucide-react';

const schema = z
    .object({
        email: z.email("Invalid email").min(1, "Email is required"),
        password: z.string().min(8, "Password must be at least 8 characters").min(1, "Password is required"),
    })


const SignIn = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const signinFormData = useSelector((state: RootState) => state.auth.signinFormData);

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            email: "",
            password: "",
        },
    });


    useEffect(() => {
        if (signinFormData) {
            reset(signinFormData);
        }
    }, []);

    useEffect(() => {
        const subscription = watch((value) => {
            dispatch(saveSigninFormData({
                email: value.email,
                password: "",
            }));
        });
        return () => subscription.unsubscribe();
    }, [watch, dispatch]);

    const handleLogin = async (loggedInData: any) => {
        setIsLoading(true);

        const { data, error } = await supabase.auth.signInWithPassword({
            email: loggedInData.email,
            password: loggedInData.password,
        })
        // console.log("data.user", data)

        if (data?.user !== null) {
            try {
                // Ensure profile exists before declaring success
                await dispatch(fetchSession()).unwrap();
                dispatch(clearSigninFormData());

                addToast({
                    title: "Success",
                    description: "Logged in successfully",
                    color: "success",
                    variant: "bordered",
                })
                router.push("/multi-user");
            } catch (err: any) {
                console.log("err", err);
                // Profile missing or other error
                await supabase.auth.signOut(); // Force sign out to clean state
                addToast({
                    title: "Error",
                    description: err || "Login failed",
                    color: "danger",
                    variant: "bordered",
                });
            }
        }

        // if (data.user === null) {
        //     addToast({
        //         title: "Error",
        //         description: "User not found",
        //         color: "danger",
        //         variant: "bordered"
        //     })
        // }

        if (error) {
            addToast({
                title: "Error",
                description: "Invalid credentials or User not found",
                color: "danger",
                variant: "bordered",
            })
        }
        setIsLoading(false);
        return data;
    }

    const onSubmit = (loginData: any) => {
        handleLogin(loginData);
    }

    return (
        <Form className='flex flex-col gap-0 gap-y-3' onSubmit={handleSubmit(onSubmit)}>
            <article className='w-full'>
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
                        inputWrapper: `text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:border-dark_border dark:bg-dark_border/15 dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi`,
                    }}
                    {...register("email")}
                />
                {errors.email && (
                    <p className="text-red-500 text-[12px]">{errors.email.message}</p>
                )}
            </article>
            <article className='relative w-full'>
                <Link href="/forgot-password" className='absolute z-50 top-0 right-0 text-sm font-medium text-tuatara dark:text-white hover:text-sushi hover:underline leading-none'>Forgot Password?</Link>
                <Input
                    label='Password'
                    labelPlacement={"outside-top"}
                    placeholder='Enter your password'
                    type={isVisible ? "text" : "password"}
                    variant='bordered'
                    radius='md'
                    endContent={
                        <Button
                            isIconOnly
                            disableRipple
                            disableAnimation
                            radius="none"
                            className="flex bg-transparent items-center p-0 m-0"
                            onPress={() => setIsVisible(!isVisible)}
                        >
                            {!isVisible ? (
                                <Eye size={16} className="text-jumbo dark:text-dark_border" />
                            ) : (
                                <EyeOff size={16} className="text-jumbo dark:text-dark_border" />
                            )}
                        </Button>
                    }
                    classNames={{
                        label: "text-black dark:text-white font-medium text-sm",
                        input: `${!isVisible && watch("password")?.length > 0 ? "text-2xl font-medium" : "text-sm font-normal"} tracking-wider`,
                        inputWrapper: `text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:border-dark_border dark:bg-dark_border/15 dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi`,
                    }}
                    {...register("password")}
                    onKeyDown={(e) => {
                        if (e.key === " ") {
                            e.preventDefault();
                        }
                    }}
                />
                {errors.password && (
                    <p className="text-red-500 text-[12px]">{errors.password.message}</p>
                )}
                <p className='text-[10px] font-normal text-jumbo dark:text-dark_border/50 leading-none mt-2 mb-3'>Password should be at least 8 characters.</p>
            </article>
            <Button
                type='submit'
                fullWidth
                radius='full'
                size='md'
                className="shadow-sm bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 2xl:mb-2 py-2"
                disabled={isLoading}
                isLoading={isLoading}
            >
                {isLoading ? "Signing In..." : "Sign In"}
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
    )
}

export default SignIn
