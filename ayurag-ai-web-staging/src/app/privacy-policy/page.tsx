import Logo from '@/components/ui/Logo'
import Link from 'next/link'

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
            <h1 className="xl:text-[40px] font-semibold text-mineral_green dark:text-white mt-5 mb-[50px]">Privacy Policy</h1>
            <section className="space-y-10">
                <p className="font-normal text-[22px] text-jumbo mb-6">Last updated: {new Date().toLocaleDateString()}</p>
                <p className="font-normal text-[22px] text-jumbo mb-6">Your privacy is important to us.<br />This Privacy Policy explains how AyuRAG collects, uses, stores, and protects your information.</p>
                <p className="font-normal text-[22px] text-jumbo">By using AyuRAG, you agree to this Privacy Policy.</p>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Information We Collect</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">A. Information You Provide</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Name</li>
                        <li>Age</li>
                        <li>Gender (optional)</li>
                        <li>Email</li>
                        <li>Prakriti / Dosha assessment answers</li>
                        <li>Health goals</li>
                        <li>Chat messages</li>
                        <li>Document uploads (admin only)</li>
                    </ul>

                    <p className="font-normal text-[22px] text-jumbo">B. Automatically Collected Data</p>
                    <ul className="list-disc pl-6 space-y-1 font-normal text-[22px] text-jumbo">
                        <li>Device information</li>
                        <li>Usage analytics</li>
                        <li>App interaction data</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">We do not collect sensitive medical reports, government IDs, or financial details.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">How We Use Your Information</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">Your data helps us:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Personalize Ayurvedic recommendations</li>
                        <li>Improve the accuracy of your Prakriti profile</li>
                        <li>Enhance AI responses</li>
                        <li>Provide customer support</li>
                        <li>Improve overall product performance</li>
                        <li>We never sell your personal data.</li>
                    </ul>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">How AyuRAG Uses AI + Documents</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">Admin-uploaded PDFs are used to:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Train the RAG (Retrieval-Augmented Generation) system</li>
                        <li>Deliver accurate, trustworthy answers</li>

                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">User chats may be stored to:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Improve AI accuracy</li>
                        <li>Develop better Ayurvedic recommendations</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">Your personal data is not used to train public AI models.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Data Sharing</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">We may share limited data only with:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Service providers (cloud hosting, analytics tools)</li>
                        <li>Legal authorities if required by law</li>

                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">We never share your health tendencies, Prakriti results, or chat content with advertisers or third-party marketers.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Data Protection</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">We use:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Encrypted storage</li>
                        <li>Secure servers</li>
                        <li>Access control systems</li>
                        <li>Regular audits</li>

                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">No system is 100% secure, but we follow industry standards to protect your data.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Your Rights</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">We use:</p>
                    <p className="font-normal text-[22px] text-jumbo mb-6">Depending on your location, you may:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>Access your data</li>
                        <li>Update or correct your information</li>
                        <li>Request deletion of your account</li>
                        <li>Opt out of non-essential analytics</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">To exercise these rights, contact support.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Data Retention</h2>

                    <p className="font-normal text-[22px] text-jumbo mb-6">We retain:</p>
                    <ul className="list-disc pl-6 space-y-1 mb-5 font-normal text-[22px] text-jumbo">
                        <li>User accounts until deleted</li>
                        <li>Chat history for AI improvement</li>
                        <li>Admin documents until removed manually</li>
                    </ul>
                    <p className="font-normal text-[22px] text-jumbo">If you delete your account, your personal data will be permanently erased within 30 days.</p>
                </article>

                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Third-Party Links</h2>

                    <p className="font-normal text-[22px] text-jumbo">
                        AyuRAG may contain links to external websites.<br />We are not responsible for their privacy practices.
                    </p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Children’s Privacy</h2>

                    <p className="font-normal text-[22px] text-jumbo">
                        AyuRAG is not intended for users under 13.<br />If usage is detected, we will delete the account.
                    </p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Policy Updates</h2>

                    <p className="font-normal text-[22px] text-jumbo">
                        We may update this Privacy Policy.<br />Changes take effect when posted.
                    </p>
                </article>
                <article>
                    <h2 className="text-tuatara dark:text-white text-[22px] font-semibold mb-5">Contact Us</h2>

                    <p className="font-normal text-[22px] text-jumbo">
                        For questions, support, or concerns:<br />
                        Email: <a href="mailto:support@ayurag.app">support@ayurag.app</a>
                    </p>
                </article>

            </section>
        </section>)
}

export default page