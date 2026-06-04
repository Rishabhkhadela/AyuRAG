"use client";

import { useForm, Controller } from "react-hook-form";
import { size, z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
    Input,
    Select,
    SelectItem,
    DatePicker,
    Checkbox,
    Form,
    addToast,
} from "@heroui/react";

import { Button } from "@heroui/button";
import { Genders } from "@/constants";
import { formatDate } from "@/helpers/DateConversion";
import { supabase } from "@/lib/SupabaseClient";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { clearSignupFormData, saveSignupFormData } from "@/slices/Auth/AuthSlice";
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

const schema = z
    .object({
        name: z.string().min(1, "Name is required."),
        email: z.email("Invalid email").min(1, "Email is required."),
        gender: z.enum(["male", "female", "other"]),
        dob: z.string().min(1, "Date of birth is required."),
        password: z.string().min(8, "Password must be at least 8 characters.").min(1, "Password is required."),
        confirmPassword: z.string().min(1, "Confirm password is required."),
        acceptTerms: z.boolean().refine((value) => value, {
            message: "You must accept Terms & Conditions.",
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });



export default function SignupForm() {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmVisible, setIsConfirmVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    // const [isAcceptTermsConditionRule, setIsAcceptTermsConditionRule] = useState<boolean>(false);
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const signupFormData = useSelector((state: RootState) => state.auth.signupFormData);
    const hasLoadedData = useRef(false);

    const {
        register,
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            gender: undefined,
            dob: "",
            acceptTerms: false,
        },
    });

    useEffect(() => {
        if (signupFormData && !hasLoadedData.current) {
            reset(signupFormData);
            hasLoadedData.current = true;
        }
    }, []);

    useEffect(() => {
        const subscription = watch((value) => {
            const dataToSave = {
                name: value.name || "",
                email: value.email || "",
                gender: value.gender,
                dob: value.dob || "",
            };
            dispatch(saveSignupFormData(dataToSave));
        });
        return () => subscription.unsubscribe();
    }, [watch, dispatch]);

    const handleSignUp = async (registerData: any) => {
        // console.log("registerData", registerData);
        setIsLoading(true);
        const redirectUrl = process.env.NEXT_PUBLIC_REDIRECT_URL;
        const { data, error } = await supabase.auth.signUp({
            email: registerData.email,
            password: registerData.password,
            options: {
                data: {
                    name: registerData.name,
                    dob: registerData.dob,
                    gender: registerData.gender,
                },
                emailRedirectTo: redirectUrl,
            }
        });

        if (data.user) {
            // user_profiles row is created automatically by the
            // on_auth_user_created trigger (see backend/sql/002_signup_trigger.sql),
            // using dob/gender from options.data.raw_user_meta_data above.
            setIsLoading(false);
            dispatch(clearSignupFormData());
            addToast({
                title: "Verify Email",
                description: "Registration successful. We’ve sent a verification link to your email. Please verify to continue.",
                color: "success",
                variant: "bordered",
            })
            setTimeout(() => {
                router.push("/sign-in");
            }, 300)
            return registerData;
        }

        if (error) {
            addToast({
                title: "Error",
                description: error.message,
                color: "danger",
                variant: "bordered",
            })
            setIsLoading(false);
            return error;
        }
        setIsLoading(false);
        return data;
    }

    const onSubmit = async (data: any) => {
        const formData = {
            name: data.name,
            email: data.email,
            gender: data.gender,
            dob: data.dob,
            password: data.password,
            confirmPassword: data.confirmPassword,
        }
        handleSignUp(formData)
    };

    return (
        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2 2xl:gap-4 w-full">
            <div className="grid grid-cols-2 gap-2 2xl:gap-4 w-full">
                <div className="col-span-1">
                    <Input
                        label='Your Name'
                        labelPlacement={"outside-top"}
                        placeholder='Enter your name'
                        type='text'
                        variant='bordered'
                        radius='md'
                        size='md'
                        classNames={{
                            label: "text-black dark:text-white font-medium text-sm",
                            input: "font-normal text-sm",
                            inputWrapper:
                                "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                        {...register("name")}
                    />
                    {errors.name && (
                        <p className="text-red-500 text-[12px]">{errors.name?.message}</p>
                    )}
                </div>
                <div className="col-span-1">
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
                            inputWrapper:
                                "text-domino border border-domino hover:border-sushi focus-within:border-sushi bg-white dark:text-dark_border dark:bg-dark_border/15 dark:border-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                        }}
                        {...register("email")}
                    />
                    {errors.email && (
                        <p className="text-red-500 text-[12px]">{errors.email.message}</p>
                    )}
                </div>
            </div>
            <article className='relative w-full'>
                <Input
                    label='Password'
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
                <p className='text-[10px] font-normal text-jumbo dark:text-gray-400 leading-none mt-2'>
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

            <div className="grid grid-cols-2 gap-2 2xl:gap-4 w-full">
                <div className="col-span-1">
                    <Controller
                        name="gender"
                        control={control}
                        render={({ field }) => (
                            <Select
                                label="Gender"
                                labelPlacement={"outside"}
                                placeholder="Choose your gender"
                                variant='bordered'
                                radius='md'
                                size='md'
                                selectedKeys={field.value ? [field.value] : []}
                                onSelectionChange={(keys) =>
                                    field.onChange(Array.from(keys)[0])
                                }
                                classNames={{
                                    label: "!text-black dark:!text-white !font-medium !text-sm",
                                    trigger: "border border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                                    value: "text-domino dark:text-dark_border",
                                    popoverContent: "text-domino dark:text-dark_border",
                                }}
                            >
                                {Genders.map((g) => (
                                    <SelectItem key={g.key}>{g.label}</SelectItem>
                                ))}
                            </Select>
                        )}
                    />
                    {errors.gender && (
                        <p className="text-red-500 text-[12px]">{errors.gender.type === "invalid_value" && "Please select a valid gender."}</p>
                    )}
                </div>

                <div className="col-span-1">
                    <Controller
                        name="dob"
                        control={control}
                        render={({ field }) => (
                            <DatePicker
                                autoFocus
                                showMonthAndYearPickers
                                maxValue={today(getLocalTimeZone())}
                                className="text-domino -mt-[2px]"
                                label={"Date of Birth"}
                                placeholderValue={parseDate("2000-01-01")}
                                labelPlacement={"outside"}
                                variant='bordered'
                                radius='md'
                                size='md'
                                classNames={{
                                    label: "text-black dark:text-white font-medium text-sm",
                                    inputWrapper: "border-[1px] border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                                    segment: "!text-domino dark:!text-dark_border",
                                }}
                                onChange={(val) => field.onChange(formatDate(val))}
                            />
                        )}
                    />
                    {errors.dob && (
                        <p className="text-red-500 text-[12px]">{errors.dob.message}</p>
                    )}
                </div>
            </div>

            <Button
                type="submit"
                fullWidth
                radius='full'
                size='md'
                className="shadow-sm bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 2xl:mb-2 py-2"
                disabled={isLoading}
                isLoading={isLoading}
            >
                {isLoading ? "Signing Up..." : "Sign Up"}
            </Button>

            {/* <Checkbox
                defaultSelected
                color='success'
                classNames={{ icon: "text-white" }}
            >
                <p className='text-sm font-normal text-black dark:text-gray-400 leading-none'>
                    I agree to <span className='text-sushi'>Terms of Use</span> &{" "}
                    <span className='text-sushi'>Privacy Policy</span>
                </p>
            </Checkbox> */}

            {/* <Checkbox
                    // defaultSelected
                    color='success'
                    classNames={{ icon: "text-white" }}
                    isSelected={field.value}
                    onValueChange={field.onChange}
                />
                <span className='text-sm font-normal text-black dark:text-gray-400 leading-none'>I agree to</span>
                <Link href="/terms-of-use" className='text-sushi hover:underline ml-1'>
                    Terms of Use
                </Link>
                <span className='text-black dark:text-gray-400'>&</span>
                <Link href="/privacy-policy" className='text-sushi hover:underline ml-1'>
                    Privacy Policy
                </Link> */}
            <Controller
                name="acceptTerms"
                control={control}
                render={({ field }) => (
                    <div className="flex items-center gap-1 text-sm">
                        <Checkbox
                            color="success"
                            isSelected={field.value}
                            onValueChange={field.onChange}
                            classNames={{ icon: "text-white" }}
                        />
                        <span className='text-sm font-normal text-black dark:text-gray-400 leading-none'>I agree to</span>
                        <Link href="/terms-of-use" target="_blank" className='text-sushi hover:underline ml-1'>
                            Terms of Use
                        </Link>
                        <span className='text-black dark:text-gray-400'>&</span>
                        <Link href="/privacy-policy" target="_blank" className='text-sushi hover:underline ml-1'>
                            Privacy Policy
                        </Link>
                    </div>
                )}
            />
            {errors.acceptTerms && (
                <p className="text-red-500 text-[12px] mt-1">
                    {errors.acceptTerms.message}
                </p>
            )}
        </Form>
    );
}
