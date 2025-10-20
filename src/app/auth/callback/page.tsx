'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function AuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<string[]>([])

  const addDebugInfo = (info: string) => {
    console.log(info)
    setDebugInfo(prev => [...prev, `${new Date().toISOString()}: ${info}`])
  }

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        addDebugInfo('Starting auth callback process')
        const supabase = createClient()
        addDebugInfo('Supabase client created')
        
        // Check for error in URL parameters
        const errorCode = searchParams.get('error_code')
        const errorDescription = searchParams.get('error_description')
        
        if (errorCode || errorDescription) {
          addDebugInfo(`Error in URL: ${errorCode} - ${errorDescription}`)
          setError(errorDescription || decodeURIComponent(errorCode || 'Unknown error'))
          setLoading(false)
          return
        }

        // Check if we have an access token in the URL
        const accessToken = searchParams.get('access_token')
        const refreshToken = searchParams.get('refresh_token')
        
        if (accessToken) {
          addDebugInfo('Access token found in URL')
          
          // Set the session using the tokens from the URL
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || ''
          })
          
          if (error) {
            addDebugInfo(`Error setting session: ${error.message}`)
            setError(error.message)
            setLoading(false)
            return
          }
          
          if (data.session) {
            addDebugInfo('Session set successfully, redirecting to dashboard')
            router.push('/dashboard')
            return
          }
        }
        
        // Handle the OAuth callback
        const { data, error } = await supabase.auth.getSession()
        
        if (error) {
          addDebugInfo(`Error getting session: ${error.message}`)
          setError(error.message)
          setLoading(false)
          return
        }
        
        // Check if we have a session after the OAuth callback
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session) {
          // User is signed in, redirect to dashboard
          addDebugInfo('Session found, redirecting to dashboard')
          router.push('/dashboard')
        } else {
          // Try to get the session one more time after a short delay
          addDebugInfo('First attempt failed, retrying after 1 second')
          setTimeout(async () => {
            const { data: { session: retrySession } } = await supabase.auth.getSession()
            if (retrySession) {
              addDebugInfo('Session found on retry, redirecting to dashboard')
              router.push('/dashboard')
            } else {
              // Try a third time with a longer delay
              addDebugInfo('Second attempt failed, retrying after 2 seconds')
              setTimeout(async () => {
                const { data: { session: thirdRetrySession } } = await supabase.auth.getSession()
                if (thirdRetrySession) {
                  addDebugInfo('Session found on final retry, redirecting to dashboard')
                  router.push('/dashboard')
                } else {
                  // No session, might need to check for error in URL
                  const urlParams = new URLSearchParams(window.location.search)
                  const errorDescription = urlParams.get('error_description')
                  
                  if (errorDescription) {
                    addDebugInfo(`Error found in URL params: ${errorDescription}`)
                    setError(decodeURIComponent(errorDescription))
                  } else {
                    addDebugInfo('All attempts failed, showing error message')
                    setError('Tidak dapat masuk. Silakan coba lagi.')
                  }
                  setLoading(false)
                }
              }, 2000)
            }
          }, 1000)
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error'
        addDebugInfo(`Unexpected error: ${errorMessage}`)
        setError('Terjadi kesalahan saat memproses autentikasi')
        setLoading(false)
      }
    }

    handleAuthCallback()
  }, [router, searchParams])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Memproses autentikasi...</p>
          
          {debugInfo.length > 0 && (
            <div className="mt-8 p-4 bg-gray-100 rounded-lg max-w-md w-full mx-auto">
              <h3 className="text-sm font-semibold mb-2">Debug Info:</h3>
              <div className="text-xs font-mono space-y-1 max-h-40 overflow-y-auto text-left">
                {debugInfo.map((info, index) => (
                  <div key={index} className="text-gray-700">{info}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Autentikasi</h1>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="w-full bg-primary text-white py-2 px-4 rounded hover:bg-primary/90 transition-colors"
          >
            Kembali ke Halaman Login
          </button>
          
          {debugInfo.length > 0 && (
            <div className="mt-6 p-4 bg-gray-100 rounded-lg">
              <h3 className="text-sm font-semibold mb-2">Debug Info:</h3>
              <div className="text-xs font-mono space-y-1 max-h-40 overflow-y-auto">
                {debugInfo.map((info, index) => (
                  <div key={index} className="text-gray-700">{info}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return null
}

export default function AuthCallback() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  )
}