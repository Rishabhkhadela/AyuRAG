'use client'
import SignInSwiper from '@/components/sign-in/SignInSwiper';
import Link from 'next/link';
import SignUp from '../../../components/sign-up/SignUp';
import Logo from '@/components/ui/Logo';
import { Button, Spinner } from '@heroui/react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store/store';
import { signInWithGoogle } from '@/slices/Dashboard/DashboardSlice';

import Image from 'next/image';
import { Images } from '@/constants';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';

const page = () => {
    const { loading, session } = useAuthRedirect(false);
    const dispatch = useDispatch<AppDispatch>();

    if (loading || session) {
        return (
            <div className="flex items-center justify-center h-screen bg-pampas dark:bg-black">
                <Spinner size="lg" color="success" />
            </div>
        );
    }

    const handleSignUpWithGoogle = async () => {
        await dispatch(signInWithGoogle())
    }

    return (
        <main className="xl:container mx-auto px-4 md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-x-10 xl:gap-x-20 min-h-screen items-center-">

            {/* LEFT SIDE */}
            <section className="lg:col-span-4 min-h-screen flex flex-col">

                {/* TOP — LOGO */}
                <div className="pt-5 2xl:pt-[50px]">
                    <Logo
                        className="mb-auto"
                        logoClassName="w-10 h-10 2xl:w-[50px] 2xl:h-[50px]"
                        textClassName="text-2xl 2xl:text-text-[25px] font-semibold"
                    />
                </div>

                {/* CENTER — FORM */}
                <div className="flex-1 flex flex-col justify-center">
                    <figure className="space-y-2 2xl:space-y-4 mb-4 2xl:mb-8">
                        <h1 className="text-3xl 2xl:text-[30px] font-semibold text-tuatara dark:text-gray-100 leading-tight">
                            Get Started Now
                        </h1>
                        <p className="text-sm font-normal text-domino dark:text-dark_border leading-none">
                            This what people will see in your profile.
                        </p>
                    </figure>
                    <Button
                        fullWidth
                        onPress={handleSignUpWithGoogle}
                        className="border shadow-sm border-[#CBD5E1] dark:border-none bg-white rounded-[12px] font-medium text-base text-tuatara transition-all duration-300 my-3 py-[7.5px]">
                        <Image src={Images.google} alt="Google" height={20} width={20} className="w-[18px] h-[18px]" />
                        Sign in with Google
                    </Button>
                    <figure className='flex items-center gap-x-[15px] mb-[14px]'>
                        <hr className='w-full border-t border-[#D1D5DC]' /><p className='text-sm font-normal text-[#6A7282] dark:text-gray-400 leading-none'>Or</p><hr className='w-full border-t border-[#D1D5DC]' />
                    </figure>
                    <SignUp />
                </div>

                {/* BOTTOM — FOOTER TEXT */}
                <div className="pb-5 2xl:pb-[50px]">
                    <p className="text-center text-sm font-medium text-domino dark:text-gray-400 leading-none">
                        Already have an Account?{" "}
                        <Link href="/sign-in" className="text-sushi hover:underline transition-all duration-300">
                            Sign in
                        </Link>
                    </p>
                </div>
            </section>

            {/* RIGHT SIDE */}
            <section className="col-span-8 overflow-hidden py-5 2xl:py-[50px] h-screen">
                <SignInSwiper />
            </section>
        </main>

    )
}

export default page
