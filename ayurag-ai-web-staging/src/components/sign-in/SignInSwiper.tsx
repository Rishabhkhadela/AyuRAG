"use client";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import 'swiper/css';
import 'swiper/css/pagination';
import { Images } from "@/constants";
import { useState } from "react";

const chatData = [
    {
        title: "About AyuRAG",
        subTitle: "Your Personal Ayurvedic Intelligence",
        slideData: [
            {
                title: "Ayurvedic Wisdom",
                subTitle: "Ancient knowledge, modern simplicity."
            },
            {
                title: "Personalized Guidance",
                subTitle: "Your Prakriti insights help the AI customize diet, lifestyle, and remedies."
            },
            {
                title: "Knowledge-Powered AI",
                subTitle: "Trained on PDFs uploaded by your Ayurvedic experts, not internet data"
            },
            {
                title: "Safe & Reliable Guidance",
                subTitle: "AyuRAG offers gentle, natural Ayurvedic suggestions and avoids medical risks"
            },
            {
                title: "Continuous Learning",
                subTitle: "Every new document your experts upload, AyuRAG becomes smarter"
            }
        ]
    },
    {
        title: "Our Mission",
        subTitle: "Subheading here",
        slideData: [
            {
                title: "What is your mission??",
                subTitle: "I learn your Ayurvedic body type and personalize every suggestion to your balance of Vata, Pitta, and Kapha, offering safe, gentle guidance to support your daily well-being."
            },
            {
                title: "How do you help me?",
                subTitle: "I learn your body type and offer safe, natural recommendations."
            },
            {
                title: "What makes you different?",
                subTitle: "Every answer I give is backed by your expert’s uploaded PDF knowledge."
            }
        ]
    },
    {
        title: "Upcoming Features",
        subTitle: "SubheadinAyuRAG evolves with you.g here",
        slideData: [
            {
                title: "Daily Routines",
                subTitle: "Personalized morning–night routine for your Prakriti."
            },
            {
                title: "Diet Planner",
                subTitle: "Food list, herbs, and meal suggestions based on your Ayurvedic type."
            },
            {
                title: "Ayurvedic Remedies",
                subTitle: "Herbal remedies and Ayurvedic herbs based on your Prakriti."
            }
        ]
    }
]

const image = [{ image: Images.image1 }, { image: Images.image2 }, { image: Images.image1 }]

const SignInSwiper = () => {
    const [swiperRef, setSwiperRef] = useState<any>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    return (
        <section className="bg-pampas dark:bg-dark_secondary rounded-[36px] px-[30px] py-[30px] 2xl:px-10 2xl:py-20 transition-colors">
            <article className='text-center mb-10'>
                <h2 className='text-[36px] 2xl:text-[40px] font-semibold text-mineral_green dark:text-white leading-none'>
                    {chatData[activeIndex]?.title}
                </h2>
                <p className='text-xl font-medium text-domino dark:text-dark_border leading-none my-[15px]'>
                    {chatData[activeIndex]?.subTitle}
                </p>
            </article>
            <Swiper
                modules={[Pagination]}
                slidesPerView={1}
                spaceBetween={30}
                onSwiper={setSwiperRef}
                onSlideChange={(s) => setActiveIndex(s.activeIndex)}
                className="w-full overflow-hidden">
                {image.map((item, i) => (
                    <SwiperSlide key={i}>
                        <div className="relative w-full h-[calc(100vh-280px)] 2xl:h-[calc(100vh-440px)] rounded-[36px] overflow-hidden">
                            <Image loading="eager" src={item.image} alt="slide" fill priority={i === 0} sizes="(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1200px" className="object-cover h-auto w-auto" />
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
            <section aria-label="pagination" className="mt-10 flex justify-center gap-x-[9px]">
                {[0, 1, 2].map((i) => (
                    <button
                        key={i}
                        onClick={() => swiperRef?.slideTo(i)}
                        className={`cursor-pointer h-[9px] w-[9px] rounded-full transition-all ${activeIndex === i ? "bg-[#6CAF3C]" : "bg-[#D9D9D9] dark:bg-gray-600"}`}
                    />))}
            </section>
        </section>
    )
}

export default SignInSwiper