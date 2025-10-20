'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Camera, Settings, Sparkles, TrendingUp, Shirt, Clock, MoreHorizontal, CreditCard, Crown, Star, Zap, Check, RefreshCw } from 'lucide-react'
import { getUserProfile, getDashboardStats, getRecentGenerations, getRecentWardrobeItems, getRecentModels } from '@/lib/dashboard-data'
import { createClient } from '@/lib/supabase/client'

// Define types for our data
interface UserProfile {
  id: string
  full_name: string | null
  avatar_url: string | null
  credits: number
  created_at: string
}

interface DashboardStats {
  totalGenerations: number
  thisMonthGenerations: number
  wardrobeItems: number
  models: number
}

interface RecentGeneration {
  id: string
  status: string
  created_at: string
  models: { name: string; image_url: string } | null
  wardrobe_items: { name: string; image_url: string } | null
}

interface WardrobeItem {
  id: string
  name: string
  image_url: string
  category: string
  created_at: string
}

interface Model {
  id: string
  name: string
  image_url: string
  gender: string
  created_at: string
}

interface SubscriptionPlan {
  id: string
  name: string
  price: number
  credits: number
  features: string[]
  popular?: boolean
  icon: React.ReactNode
  billing: string
}

interface CreditPackage {
  id: string
  credits: number
  price: number
  bonus?: number
  description: string
  popular?: boolean
}

export default function Dashboard() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    totalGenerations: 0,
    thisMonthGenerations: 0,
    wardrobeItems: 0,
    models: 0
  })
  const [recentGenerations, setRecentGenerations] = useState<RecentGeneration[]>([])
  const [recentWardrobeItems, setRecentWardrobeItems] = useState<WardrobeItem[]>([])
  const [recentModels, setRecentModels] = useState<Model[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubscriptionDialogOpen, setIsSubscriptionDialogOpen] = useState(false)
  const [isCreditDialogOpen, setIsCreditDialogOpen] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

  // Subscription plans data
  const subscriptionPlans: SubscriptionPlan[] = [
    {
      id: 'basic',
      name: 'Basic',
      price: 0,
      credits: 10,
      features: [
        '10 credits per bulan',
        'Generasi unlimited',
        'Model unlimited',
        'Wardrobe unlimited',
        'Support dasar'
      ],
      icon: <Star className="h-5 w-5" />,
      billing: 'per bulan'
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 99000,
      credits: 100,
      features: [
        '100 credits per bulan',
        'Semua fitur Basic',
        'Processing prioritas',
        'Resolusi tinggi',
        'Support prioritas'
      ],
      popular: true,
      icon: <Crown className="h-5 w-5" />,
      billing: 'per bulan'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 299000,
      credits: 500,
      features: [
        '500 credits per bulan',
        'Semua fitur Pro',
        'API access',
        'Custom branding',
        'Dedicated support'
      ],
      icon: <Zap className="h-5 w-5" />,
      billing: 'per bulan'
    }
  ]

  // Credit packages data
  const creditPackages: CreditPackage[] = [
    {
      id: 'small',
      credits: 10,
      price: 15000,
      description: 'Paket hemat untuk mencoba fitur'
    },
    {
      id: 'medium',
      credits: 25,
      price: 35000,
      description: 'Paket populer dengan harga terbaik',
      bonus: 5,
      popular: true
    },
    {
      id: 'large',
      credits: 50,
      price: 65000,
      description: 'Paket hemat untuk penggunaan reguler'
    },
    {
      id: 'xlarge',
      credits: 100,
      price: 120000,
      description: 'Paket value terbaik',
      bonus: 20
    }
  ]

  // Function to refresh all dashboard data
  const refreshDashboardData = async (userId: string) => {
    try {
      console.log('🔄 Refreshing dashboard data...')

      // Fetch user profile (for updated credits)
      const profileData = await getUserProfile(userId)
      if (profileData) {
        setUser({
          id: profileData.id,
          full_name: profileData.full_name,
          avatar_url: profileData.avatar_url,
          credits: profileData.credits || 0,
          created_at: profileData.created_at || ''
        })
        console.log(`✅ Updated credits: ${profileData.credits}`)
      }

      // Fetch dashboard stats
      const statsData = await getDashboardStats(userId)
      setStats(statsData)
      console.log('✅ Updated stats:', statsData)

      // Fetch recent generations
      const generationsData = await getRecentGenerations(userId)
      setRecentGenerations(generationsData)

      // Fetch recent wardrobe items
      const wardrobeData = await getRecentWardrobeItems(userId)
      setRecentWardrobeItems(wardrobeData)

      // Fetch recent models
      const modelsData = await getRecentModels(userId)
      setRecentModels(modelsData)

      // Update last refresh time
      setLastRefresh(new Date())

      console.log('✅ Dashboard data refreshed successfully')
    } catch (error) {
      console.error('Error refreshing dashboard data:', error)
    }
  }

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get current session first
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          console.log('📊 Fetching initial dashboard data...')

          // Fetch user profile
          const profileData = await getUserProfile(session.user.id)
          if (profileData) {
            setUser({
              id: profileData.id,
              full_name: profileData.full_name,
              avatar_url: profileData.avatar_url,
              credits: profileData.credits || 0,
              created_at: profileData.created_at || ''
            })
            console.log(`✅ User profile loaded - Credits: ${profileData.credits}`)
          }

          // Fetch dashboard stats
          const statsData = await getDashboardStats(session.user.id)
          setStats(statsData)

          // Fetch recent generations
          const generationsData = await getRecentGenerations(session.user.id)
          setRecentGenerations(generationsData)

          // Fetch recent wardrobe items
          const wardrobeData = await getRecentWardrobeItems(session.user.id)
          setRecentWardrobeItems(wardrobeData)

          // Fetch recent models
          const modelsData = await getRecentModels(session.user.id)
          setRecentModels(modelsData)

          console.log('✅ Initial dashboard data loaded')

          // Set initial refresh time
          setLastRefresh(new Date())
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()

    // Set up auth state listener
    const supabase = createClient()
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          fetchUserData()
        } else {
          setUser(null)
          setStats({
            totalGenerations: 0,
            thisMonthGenerations: 0,
            wardrobeItems: 0,
            models: 0
          })
          setRecentGenerations([])
          setRecentWardrobeItems([])
          setRecentModels([])
        }
      }
    )

    // Set up automatic refresh interval (every 30 seconds)
    const refreshInterval = setInterval(() => {
      const supabase = createClient()
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          refreshDashboardData(session.user.id)
        }
      })
    }, 30000) // 30 seconds

    return () => {
      subscription.unsubscribe()
      clearInterval(refreshInterval)
    }
  }, [])

  
  // Format date to relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'Baru saja'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} menit yang lalu`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} jam yang lalu`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} hari yang lalu`
    
    return date.toLocaleDateString('id-ID')
  }

  // Get status badge variant
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed': return 'default'
      case 'processing': return 'secondary'
      case 'pending': return 'outline'
      case 'failed': return 'destructive'
      default: return 'outline'
    }
  }

  // Get status text in Indonesian
  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Selesai'
      case 'processing': return 'Diproses'
      case 'pending': return 'Menunggu'
      case 'failed': return 'Gagal'
      default: return status
    }
  }

  // Handle subscription purchase
  const handleSubscribe = async (planId: string) => {
    try {
      const plan = subscriptionPlans.find(p => p.id === planId)
      if (!plan) return

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        alert('Anda harus login untuk berlangganan')
        return
      }

      // TODO: Implement actual payment processing with payment gateway
      // For now, we'll simulate the process

      // Update user credits
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          credits: plan.credits,
          subscription_plan: planId
        } as any)
        .eq('id', user.id)

      if (updateError) {
        console.error('Error updating subscription:', updateError)
        alert('Gagal memperbarui subscription')
        return
      }

      // Record credit transaction
      const { error: transactionError } = await supabase
        .from('credit_transactions')
        .insert({
          user_id: user.id,
          amount: plan.credits,
          transaction_type: 'subscription',
          description: `Subscription: ${plan.name} (${plan.billing})`,
          reference_id: planId
        } as any)

      if (transactionError) {
        console.error('Error recording subscription transaction:', transactionError)
        // Don't fail the whole process if transaction recording fails
      }

      // Update local state and refresh dashboard data
      if (user) {
        setUser(prev => prev ? { ...prev, credits: plan.credits } : null)
        // Refresh all dashboard data to show updated credits
        await refreshDashboardData(user.id)
      }

      setIsSubscriptionDialogOpen(false)
      alert(`Berhasil berlangganan ke plan ${plan.name}!`)
    } catch (error) {
      console.error('Error subscribing:', error)
      alert('Terjadi kesalahan saat berlangganan')
    }
  }

  // Handle credit purchase
  const handlePurchaseCredits = async (packageId: string) => {
    try {
      const pkg = creditPackages.find(p => p.id === packageId)
      if (!pkg) return

      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        alert('Anda harus login untuk membeli credits')
        return
      }

      // TODO: Implement actual payment processing with payment gateway
      // For now, we'll simulate the process

      // Get current user profile to check existing credits
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', user.id)
        .single()

      const currentCredits = (currentProfile as any)?.credits || 0
      const totalCredits = pkg.credits + (pkg.bonus || 0)

      // Update user credits
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ credits: currentCredits + totalCredits } as any)
        .eq('id', user.id)

      if (updateError) {
        console.error('Error updating credits:', updateError)
        alert('Gagal memperbarui credits')
        return
      }

      // Record credit transaction
      const { error: transactionError } = await supabase
        .from('credit_transactions')
        .insert({
          user_id: user.id,
          amount: totalCredits,
          transaction_type: 'purchase',
          description: `Credit purchase: ${pkg.credits} credits ${pkg.bonus ? `+ ${pkg.bonus} bonus` : ''}`,
          reference_id: packageId
        } as any)

      if (transactionError) {
        console.error('Error recording purchase transaction:', transactionError)
        // Don't fail the whole process if transaction recording fails
      }

      // Update local state and refresh dashboard data
      setUser(prev => prev ? { ...prev, credits: currentCredits + totalCredits } : null)

      // Refresh all dashboard data to show updated credits and stats
      await refreshDashboardData(user.id)

      setIsCreditDialogOpen(false)
      alert(`Berhasil membeli ${totalCredits} credits!`)
    } catch (error) {
      console.error('Error purchasing credits:', error)
      alert('Terjadi kesalahan saat membeli credits')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Memuat data...</p>
        </div>
      </div>
    )
  }

  // Handle case where user is not available
  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Tidak dapat memuat profil</h2>
          <p className="text-muted-foreground mb-4">Silakan coba login kembali</p>
          <Button onClick={() => window.location.href = '/auth/login'}>
            Login
          </Button>
        </div>
      </div>
    )
  }

  // Note: Authentication redirects are now handled by middleware

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/studio">
              <Camera className="h-4 w-4 mr-2" />
              Studio Baru
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => user && refreshDashboardData(user.id)}
            disabled={loading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
          {lastRefresh && (
            <div className="text-xs text-muted-foreground">
              Terakhir update: {lastRefresh.toLocaleTimeString('id-ID')}
            </div>
          )}
        </div>
      </div>

      {/* User Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt="Profile"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-500 text-xl">
                      {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-medium">{user?.full_name || 'Pengguna'}</h3>
                <p className="text-sm text-muted-foreground">Bergabung sejak {user?.created_at ? new Date(user.created_at).toLocaleDateString('id-ID') : 'N/A'}</p>
              </div>
            </div>
            <div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/settings">
                  <Settings className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Kredit Tersedia</span>
              <div className="flex items-center space-x-2">
                <span className={`font-medium text-lg ${
                  (user?.credits || 0) <= 1
                    ? 'text-red-600'
                    : (user?.credits || 0) <= 10
                    ? 'text-yellow-600'
                    : 'text-green-600'
                }`}>
                  💰 {user?.credits || 0}
                </span>
                {(user?.credits || 0) <= 1 && (
                  <Badge variant="destructive" className="text-xs">
                    ⚠️ Habis
                  </Badge>
                )}
                {(user?.credits || 0) > 1 && (user?.credits || 0) <= 10 && (
                  <Badge variant="secondary" className="text-xs">
                    Rendah
                  </Badge>
                )}
              </div>
            </div>
            <Progress value={((user?.credits || 0) / 100) * 100} className="h-2" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={(user?.credits || 0) > 5 ? 'default' : 'destructive'}>
                {(user?.credits || 0) > 5 ? 'Aktif' : 'Kredit Rendah'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Status Subscription
              </CardTitle>
              <CardDescription>
                Kelola subscription dan pembelian credits Anda
              </CardDescription>
            </div>
            <Badge variant="outline">
              {user?.credits && user.credits > 10 ? 'Premium' : 'Free'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Credits Tersedia</span>
                <span className="text-lg font-bold text-primary">{user?.credits || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status Plan</span>
                <Badge variant={user?.credits && user.credits > 10 ? 'default' : 'secondary'}>
                  {user?.credits && user.credits > 10 ? 'Premium User' : 'Free User'}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Button
                onClick={() => setIsSubscriptionDialogOpen(true)}
                className="w-full"
                variant="outline"
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade Plan
              </Button>
              <Button
                onClick={() => setIsCreditDialogOpen(true)}
                className="w-full"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Beli Credits
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Dialog */}
      <Dialog open={isSubscriptionDialogOpen} onOpenChange={setIsSubscriptionDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Pilih Paket Subscription</DialogTitle>
            <DialogDescription>
              Pilih plan yang sesuai dengan kebutuhan Anda
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6">
            {subscriptionPlans.map((plan) => (
              <Card
                key={plan.id}
                className={`relative ${plan.popular ? 'ring-2 ring-primary border-primary' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">
                      Paling Populer
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-2">
                    {plan.icon}
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription className="text-2xl font-bold text-primary">
                    {plan.price === 0 ? 'Gratis' : `Rp ${plan.price.toLocaleString('id-ID')}`}
                  </CardDescription>
                  <div className="text-sm text-muted-foreground">
                    {plan.credits} credits/bulan
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm">
                        <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={() => handleSubscribe(plan.id)}
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                  >
                    {plan.price === 0 ? 'Mulai Gratis' : 'Berlangganan'}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Credit Purchase Dialog */}
      <Dialog open={isCreditDialogOpen} onOpenChange={setIsCreditDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Beli Credits</DialogTitle>
            <DialogDescription>
              Tambahkan credits untuk generasi virtual try-on
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-6">
            {creditPackages.map((pkg) => (
              <Card
                key={pkg.id}
                className={`relative ${pkg.popular ? 'ring-2 ring-primary border-primary' : ''}`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">
                      Best Value
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-lg">{pkg.credits} Credits</CardTitle>
                  <CardDescription className="text-xl font-bold text-primary">
                    Rp {pkg.price.toLocaleString('id-ID')}
                  </CardDescription>
                  {pkg.bonus && (
                    <Badge variant="secondary" className="mt-2">
                      +{pkg.bonus} Bonus
                    </Badge>
                  )}
                  <p className="text-sm text-muted-foreground mt-2">
                    {pkg.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="text-center text-lg font-medium">
                    Total: {pkg.credits + (pkg.bonus || 0)} Credits
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={() => handlePurchaseCredits(pkg.id)}
                    className="w-full"
                    variant={pkg.popular ? "default" : "outline"}
                  >
                    Beli Sekarang
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Ringkasan</TabsTrigger>
          <TabsTrigger value="quick-actions">Aksi Cepat</TabsTrigger>
          <TabsTrigger value="recent-activity">Aktivitas</TabsTrigger>
          <TabsTrigger value="usage-stats">Statistik</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Generasi</CardTitle>
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalGenerations}</div>
                <p className="text-xs text-muted-foreground">
                  Total generasi virtual try-on
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bulan Ini</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.thisMonthGenerations}</div>
                <p className="text-xs text-muted-foreground">
                  Generasi bulan ini
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Item Wardrobe</CardTitle>
                <Shirt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.wardrobeItems}</div>
                <p className="text-xs text-muted-foreground">
                  Total item wardrobe
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Model Tersimpan</CardTitle>
                <Camera className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.models}</div>
                <p className="text-xs text-muted-foreground">
                  Total model tersimpan
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="quick-actions" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="cursor-pointer transition-all hover:shadow-md">
              <Link href="/studio">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-100 text-blue-600 mb-2">
                    <Camera className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">VTON Studio</CardTitle>
                  <CardDescription>Buat try-on baru dengan model dan pakaian Anda</CardDescription>
                </CardHeader>
              </Link>
            </Card>
            
            <Card className="cursor-pointer transition-all hover:shadow-md">
              <Link href="/wardrobe">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-green-100 text-green-600 mb-2">
                    <Shirt className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Wardrobe</CardTitle>
                  <CardDescription>Kelola koleksi pakaian Anda</CardDescription>
                </CardHeader>
              </Link>
            </Card>
            
            <Card className="cursor-pointer transition-all hover:shadow-md">
              <Link href="/models">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-purple-100 text-purple-600 mb-2">
                    <Camera className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">Models</CardTitle>
                  <CardDescription>Kelola model virtual Anda</CardDescription>
                </CardHeader>
              </Link>
            </Card>
            
            <Card className="cursor-pointer transition-all hover:shadow-md">
              <Link href="/history">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-orange-100 text-orange-600 mb-2">
                    <Clock className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">History</CardTitle>
                  <CardDescription>Lihat riwayat try-on Anda</CardDescription>
                </CardHeader>
              </Link>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="recent-activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Terbaru</CardTitle>
              <CardDescription>Generasi try-on terbaru Anda</CardDescription>
            </CardHeader>
            <CardContent>
              {recentGenerations.length > 0 ? (
                <div className="space-y-4">
                  {recentGenerations.map((generation) => (
                    <div key={generation.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden">
                          {generation.models?.image_url ? (
                            <img src={generation.models.image_url} alt="Model" className="w-full h-full object-cover" />
                          ) : (
                            <Camera className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">
                            {generation.models?.name || 'Model'} × {generation.wardrobe_items?.name || 'Pakaian'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatRelativeTime(generation.created_at)}
                          </p>
                        </div>
                      </div>
                      <Badge variant={getStatusVariant(generation.status)}>
                        {getStatusText(generation.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Belum ada aktivitas</p>
                  <Button variant="outline" className="mt-2" asChild>
                    <Link href="/studio">Buat Try-on Pertama Anda</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="usage-stats" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Item Wardrobe Terbaru</CardTitle>
                <CardDescription>Pakaian yang baru saja Anda tambahkan</CardDescription>
              </CardHeader>
              <CardContent>
                {recentWardrobeItems.length > 0 ? (
                  <div className="space-y-3">
                    {recentWardrobeItems.map((item) => (
                      <div key={item.id} className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-md bg-gray-100 overflow-hidden">
                          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.category} • {formatRelativeTime(item.created_at)}
                          </p>
                        </div>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground">Belum ada item wardrobe</p>
                    <Button variant="outline" className="mt-2" asChild>
                      <Link href="/wardrobe">Tambah Pakaian</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Model Terbaru</CardTitle>
                <CardDescription>Model virtual yang baru saja Anda tambahkan</CardDescription>
              </CardHeader>
              <CardContent>
                {recentModels.length > 0 ? (
                  <div className="space-y-3">
                    {recentModels.map((model) => (
                      <div key={model.id} className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-md bg-gray-100 overflow-hidden">
                          <img src={model.image_url} alt={model.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{model.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {model.gender === 'male' ? 'Pria' : model.gender === 'female' ? 'Wanita' : 'Lainnya'} • {formatRelativeTime(model.created_at)}
                          </p>
                        </div>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground">Belum ada model</p>
                    <Button variant="outline" className="mt-2" asChild>
                      <Link href="/models">Tambah Model</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}