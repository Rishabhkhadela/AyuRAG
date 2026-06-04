import Logo from "@/components/ui/Logo"
import Link from "next/link"

const page = () => {
    return (
        <section className="container mx-auto px-4 lg:px-6 xl:px-8 py-[50px]">
            <Link href="/">
            <Logo
                className=""
                logoClassName="w-10 h-10 2xl:w-[50px] 2xl:h-[50px]"
                textClassName="text-2xl 2xl:text-text-[25px] font-semibold"
            />
            </Link>
            <h1 className="xl:text-[40px] font-semibold text-mineral_green dark:text-white mt-5 mb-[50px]">Terms of Use</h1>
            <section className="space-y-10">

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Introduction</h2>

                    <p className="font-normal text-[22px] text-jumbo">
                        Welcome to AyuRAG, your AI-powered Ayurvedic guidance companion. By accessing or using our app, website, or services, you agree to these Terms of Use. If you do not agree, please do not continue using AyuRAG.
                    </p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">What AyuRAG Provides</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">AyuRAG offers:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Personalized Ayurvedic wellness guidance</li>
                        <li>Dosha/Prakriti assessment</li>
                        <li>Insights based on documents uploaded by your Ayurvedic experts/admin</li>
                        <li>General lifestyle and diet suggestions based on Ayurvedic principles</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">AyuRAG is not a medical service and does not replace professional healthcare.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Eligibility</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">You must be:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>At least 18 years old</li>
                        <li>Using the app under the supervision of a legal guardian</li>
                    </ul>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Your Health & Safety</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">AyuRAG provides general wellness guidance, not:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Medical diagnosis</li>
                        <li>Treatment plans</li>
                        <li>Emergency advice</li>
                        <li>Prescription medication suggestions</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">If you experience severe symptoms, allergies, or health issues, consult a certified doctor immediately.</p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">User Responsibilities</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">You agree to:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Provide accurate information during signup and the Prakriti test</li>
                        <li>Not misuse or manipulate the app</li>
                        <li>Not upload harmful, illegal, or copyrighted content without permission</li>
                        <li>Use AyuRAG only for personal wellness purposes</li>
                    </ul>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Limitation of Liability</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">AyuRAG is not responsible for:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Incorrect assumptions based on incomplete user input</li>
                        <li>Adverse reactions to herbs, foods, or routines</li>
                        <li>Misinterpretation of AI-generated suggestions</li>
                        <li>Any loss, damage, or injury resulting from using the app</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">Use all suggestions with discretion and consult professionals when needed.</p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Content Ownership</h2>
                    <p className="font-normal text-[22px] text-jumbo mb-6">All content, design, algorithms, branding, images, and text inside AyuRAG belong to us.<br />You may not copy, distribute, reverse-engineer, or replicate the platform.</p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Changes to the Service</h2>
                    <p className="font-normal text-[22px] text-jumbo mb-6">We may update features, content, or access rules without notice.<br />Your continued use means you accept the changes.</p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Account Termination</h2>
                    <p className="font-normal text-[22px] text-jumbo mb-6">We may suspend or terminate accounts that:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Violate our Terms</li>
                        <li>Misuse the platform</li>
                        <li>Pose risks to other users or the system</li>
                    </ul>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Governing Law</h2>
                    <p className="font-normal text-[22px] text-jumbo mb-6">These Terms follow the applicable laws of your country/state.<br />Any disputes must be resolved through appropriate legal channels.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Contact Us</h2>

                    <p className="font-normal text-[22px] text-jumbo">
                        For questions, support, or concerns:<br />
                        Email: <a href="mailto:support@ayurag.app">support@ayurag.app</a>
                    </p>
                </article>

            </section>
        </section>
    )
}

export default page