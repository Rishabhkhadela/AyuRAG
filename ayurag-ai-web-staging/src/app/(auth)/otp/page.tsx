import OtpClient from "@/components/otp/OtpClient";
import { Suspense } from "react"


const page = () => {
    return (
        <Suspense>
            <OtpClient />
        </Suspense>
    )
}

export default page