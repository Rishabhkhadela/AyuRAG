import { NextResponse } from 'next/server'
// The client you created from the Server-Side Auth instructions
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { type NextRequest } from 'next/server' // Added NextRequest import

// export async function GET(request: NextRequest) {
//     const { searchParams, origin } = new URL(request.url);
//     const code = searchParams.get("code");
//     const next = searchParams.get("next") ?? "/multi-user";

//     if (code) {
//         const cookieStore = await cookies()

//         // We need a response to set cookies on
//         const response = NextResponse.redirect(`${origin}${next}`);

//         const supabase = createServerClient(
//             process.env.NEXT_PUBLIC_SUPABASE_URL!,
//             process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//             {
//                 cookies: {
//                     get(name: string) {
//                         return cookieStore.get(name)?.value
//                     },
//                     set(name: string, value: string, options: CookieOptions) {
//                         response.cookies.set({
//                             name,
//                             value,
//                             ...options,
//                         })
//                     },
//                     remove(name: string, options: CookieOptions) {
//                         response.cookies.set({
//                             name,
//                             value: '',
//                             ...options,
//                         })
//                     },
//                 },
//             }
//         )
//         const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);

//         if (!error && user) {
//             // Check if it's a Google user and if data is missing
//             const isGoogleUser = user.app_metadata?.provider === 'google';

//             if (isGoogleUser) {
//                 // Fetch main profile from profiles table (for dob, gender)
//                 const { data: mainProfileData } = await supabase
//                     .from("profiles")
//                     .select("dob, gender")
//                     .eq("user_id", user.id)
//                     .eq("is_UserProfile", true)
//                     .maybeSingle();

//                 const isMissingData = !mainProfileData?.dob || !mainProfileData?.gender;

//                 if (isMissingData) {
//                     // Redirect directly to onboarding if data is missing
//                     const onboardingResponse = NextResponse.redirect(`${origin}/onboarding`);
//                     // Copy cookies from the original response to the new redirect
//                     response.cookies.getAll().forEach(cookie => {
//                         onboardingResponse.cookies.set(cookie);
//                     });
//                     return onboardingResponse;
//                 }
//             }

//             return response
//         }
//     }

//     // return the user to an error page with instructions
//     return NextResponse.redirect(`${origin}/sign-in?error=auth_code_error`)
// }
export async function GET(request: NextRequest) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");

    // Default fallback if no 'next' is provided
    const nextPath = searchParams.get("next") ?? "/multi-user";

    // Ensure we use the correct origin for redirects
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? origin;
    console.log("siteUrl",siteUrl)

    if (code) {
        const cookieStore = await cookies();

        // 1. Create a placeholder response
        let response = NextResponse.redirect(`${siteUrl}${nextPath}`);
        console.log("response",response)

        // 2. Initialize Supabase with the response object to catch cookies
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    get(name: string) {
                        return cookieStore.get(name)?.value
                    },
                    set(name: string, value: string, options: CookieOptions) {
                        cookieStore.set({ name, value, ...options })
                        response.cookies.set({ name, value, ...options })
                    },
                    remove(name: string, options: CookieOptions) {
                        cookieStore.set({ name, value: '', ...options })
                        response.cookies.set({ name, value: '', ...options })
                    },
                },
            }
        )

        // 3. Exchange code for session
        const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error && user) {
            const isGoogleUser = user.app_metadata?.provider === 'google';

            if (isGoogleUser) {
                const { data: mainProfileData } = await supabase
                    .from("profiles")
                    .select("dob, gender")
                    .eq("user_id", user.id)
                    .eq("is_UserProfile", true)
                    .maybeSingle();

                const isMissingData = !mainProfileData?.dob || !mainProfileData?.gender;
                console.log("isMissingData",isMissingData)

                if (isMissingData) {
                    // 4. Update the existing response's location instead of creating a new one
                    // This preserves the cookies already set by the Supabase client
                    return NextResponse.redirect(`${siteUrl}/onboarding`, {
                        headers: response.headers // This carries the Set-Cookie headers
                    });
                }
            }
            return response;
        }
    }

    // If something went wrong, clear the path and send to sign-in
    return NextResponse.redirect(`${siteUrl}/sign-in?error=auth_code_error`);
}

