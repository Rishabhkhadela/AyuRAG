'use client'
import {
    Select,
    SelectItem,
    DatePicker,
    Form,
    Button,
    addToast,
} from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Genders } from "@/constants";
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import { formatDate } from "@/helpers/DateConversion";
import { supabase } from "@/lib/SupabaseClient";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { fetchSession } from "@/slices/Dashboard/DashboardSlice";
import { useRouter } from "next/navigation";

const schema = z
    .object({
        gender: z.enum(["male", "female", "other"]),
        dob: z.string().min(1, "Date of birth is required."),
    })

const OnBoarding = () => {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();


    useEffect(() => {

        window.history.pushState(null, "", window.location.pathname);

        const handlePopState = () => {
            console.log("clicked");
        }

        window.addEventListener("popstate", handlePopState)

        return () => {
            window.removeEventListener("popstate", handlePopState)
        }
    }, [])

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            gender: undefined,
            dob: "",
        },
    });

    const handleOnboardUser = async (onboardingData: any) => {
        try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError || !session) {
                throw new Error(sessionError?.message || "No active session found.");
            }

            const { user } = session;
            // console.log("user", user);

            // 1. Check if a main profile already exists
            const { data: existingProfile, error: fetchError } = await supabase
                .from("profiles")
                .select("id")
                .eq("user_id", user.id)
                .eq("is_UserProfile", true)
                .maybeSingle();

            if (fetchError) throw fetchError;

            const profilePayload = {
                user_id: user.id,
                name: user.user_metadata?.full_name || user.user_metadata?.name,
                dob: onboardingData.dob,
                gender: onboardingData.gender,
                is_UserProfile: true,
                is_generic: false
            };

            if (existingProfile) {
                // Update existing main profile
                const { error: updateError } = await supabase
                    .from("profiles")
                    .update(profilePayload)
                    .eq("id", existingProfile.id);
                if (updateError) throw updateError;
            } else {
                // Insert new main profile
                const { error: insertError } = await supabase
                    .from("profiles")
                    .insert([profilePayload]);
                if (insertError) throw insertError;
            }

            addToast({
                title: "Success",
                description: "Onboarding completed successfully.",
                color: "success",
                variant: "bordered",
            });

            // 2. Refresh the session in Redux to update local state with dob/gender
            await dispatch(fetchSession()).unwrap();

            // 3. Then go to multi-user
            router.push("/multi-user");

        } catch (err: any) {
            console.error("Onboarding error:", err);
            addToast({
                title: "Error",
                description: err.message || "An unexpected error occurred during onboarding.",
                color: "danger",
                variant: "bordered",
            });
        }
    }



    return (
        <Form className='flex flex-col gap-0 gap-y-3' onSubmit={handleSubmit(handleOnboardUser)}>
            <article className='w-full'>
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
            </article>
            <article className='relative w-full'>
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
            </article>
            <Button
                type='submit'
                fullWidth
                radius='full'
                size='md'
                className="shadow-sm bg-sushi hover:bg-[#5a9a32] font-medium text-sm text-alabaster transition-all duration-300 2xl:mb-2 py-2"
            >
                Continue
            </Button>
        </Form>
    )
}

export default OnBoarding