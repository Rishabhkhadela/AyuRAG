'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/SupabaseClient'
import { Spinner } from '@heroui/react'

export default function HomePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session) {
          // User is authenticated, go to multi-user
          router.push('/multi-user')
        } else {
          // User is not authenticated, go to sign-in
          router.push('/sign-in')
        }
      } catch (error) {
        // console.error('Error checking auth:', error)
        router.push('/sign-in')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-pampas dark:bg-black">
        <Spinner size="lg" color="success" />
      </div>
    )
  }

  return null
}
