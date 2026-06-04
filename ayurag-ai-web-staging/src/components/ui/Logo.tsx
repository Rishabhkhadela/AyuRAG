import { Images } from '@/constants'
import Image from 'next/image'

const Logo = ({ className, logoClassName, textClassName }: { className?: string, logoClassName?: string, textClassName?: string }) => {
    return (
        <article className={`flex items-center gap-x-[5px] ${className}`}>
            <Image src={Images.logo} alt="logo" className={`${logoClassName}`} />
            <p className={`leading-none text-mineral_green dark:text-gray-200 ${textClassName}`}>AyuRAG</p>
        </article>
    )
}

export default Logo