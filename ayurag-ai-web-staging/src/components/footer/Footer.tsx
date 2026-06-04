const Footer = () => {
    return (
        <section className="py-[13px] 2xl:py-[23px] w-full bg-white dark:bg-dark_primary transition-colors"
            style={{ height: "var(--footer-h)" }}
        >
            <p className="text-sm leading-none text-gray-500 dark:text-dark_border/50 w-max mx-auto">
                AyuRAG provides answer based on expert's uploaded documents
            </p>
        </section>
    )
}

export default Footer
