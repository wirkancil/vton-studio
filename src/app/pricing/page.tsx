'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Layout } from '@/components/layout/Layout'
import { Check, Star, Sparkles, Crown, Zap } from 'lucide-react'

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')
  
  const plans = [
    {
      id: 'free',
      name: 'Free',
      description: 'Coba fitur dasar VTON',
      icon: Star,
      price: {
        monthly: 0,
        yearly: 0
      },
      features: [
        '30 kredit per bulan',
        '1 model virtual',
        '10 item wardrobe',
        'Generasi kualitas standar',
        'Support via email',
        'Histori generasi terbatas (30 hari)'
      ],
      notIncluded: [
        'Akses ke model premium',
        'Generasi kualitas tinggi',
        'Prioritas processing',
        'Akses ke fitur eksklusif'
      ],
      popular: false
    },
    {
      id: 'pro',
      name: 'Pro',
      description: 'Untuk pengguna aktif dan profesional',
      icon: Sparkles,
      price: {
        monthly: 149000,
        yearly: 1290000
      },
      features: [
        '100 kredit per bulan',
        '5 model virtual',
        '50 item wardrobe',
        'Generasi kualitas tinggi',
        'Prioritas processing',
        'Support prioritas',
        'Histori generasi 1 tahun',
        'Akses ke model premium',
        'Fitur batch generation'
      ],
      notIncluded: [
        'API Access',
        'Custom watermark removal',
        'Dedicated support'
      ],
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'Solusi lengkap untuk bisnis',
      icon: Crown,
      price: {
        monthly: 499000,
        yearly: 4990000
      },
      features: [
        'Kredit tak terbatas',
        'Model virtual tak terbatas',
        'Wardrobe tak terbatas',
        'Generasi kualitas ultra tinggi',
        'Processing tercepat',
        'Support dedicated 24/7',
        'Histori generasi selamanya',
        'Akses ke semua model premium',
        'Fitur batch generation',
        'API Access',
        'Custom watermark removal',
        'Integrasi kustom',
        'Training model kustom'
      ],
      notIncluded: [],
      popular: false
    }
  ]
  
  const faqs = [
    {
      question: 'Bagaimana cara kerja sistem kredit?',
      answer: 'Setiap generasi try-on menggunakan 1 kredit. Kredit akan direset setiap bulan pada tanggal yang sama dengan tanggal pembelian langganan Anda. Kredit yang tidak digunakan akan hangus di akhir periode billing.'
    },
    {
      question: 'Bisakah saya mengubah plan kapan saja?',
      answer: 'Ya, Anda dapat upgrade atau downgrade plan kapan saja. Jika Anda upgrade, Anda akan langsung mendapatkan manfaat plan baru. Jika downgrade, perubahan akan berlaku pada periode billing berikutnya.'
    },
    {
      question: 'Apakah ada uji coba gratis?',
      answer: 'Ya, kami menawarkan plan Free dengan 30 kredit per bulan untuk mencoba semua fitur dasar kami. Tidak ada kartu kredit diperlukan untuk mendaftar plan Free.'
    },
    {
      question: 'Bagaimana cara pembayaran?',
      answer: 'Kami menerima pembayaran melalui transfer bank, kartu kredit, dan dompet digital (OVO, GoPay, DANA). Pembayaran tahunan mendapatkan diskon 28%.'
    },
    {
      question: 'Apakah saya bisa membatalkan langganan?',
      answer: 'Ya, Anda dapat membatalkan langganan kapan saja. Anda masih dapat menggunakan fitur hingga akhir periode billing yang telah dibayar.'
    }
  ]
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }
  
  return (
    <Layout>
      <div className="container mx-auto py-6 px-4 md:px-6 lg:px-8">
        <div className="flex flex-col space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Pricing</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Pilih plan yang sesuai dengan kebutuhan Anda. Semua plan termasuk fitur VTON dasar.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center space-x-2">
              <span className={`text-sm ${billingCycle === 'monthly' ? 'font-medium' : 'text-muted-foreground'}`}>
                Bulanan
              </span>
              <button
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-primary transition-transform ${
                    billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={`text-sm ${billingCycle === 'yearly' ? 'font-medium' : 'text-muted-foreground'}`}>
                Tahunan
              </span>
              {billingCycle === 'yearly' && (
                <Badge variant="secondary" className="ml-2">
                  Hemat 28%
                </Badge>
              )}
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const Icon = plan.icon
              const price = plan.price[billingCycle]
              const isYearly = billingCycle === 'yearly'
              
              return (
                <Card
                  key={plan.id}
                  className={`relative ${
                    plan.popular
                      ? 'border-primary shadow-lg scale-105'
                      : 'border-border'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-0 right-0 flex justify-center">
                      <Badge className="bg-primary text-primary-foreground">
                        Paling Populer
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="text-center pb-4">
                    <div className="flex justify-center mb-2">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        plan.id === 'free' ? 'bg-gray-100 text-gray-600' :
                        plan.id === 'pro' ? 'bg-blue-100 text-blue-600' :
                        'bg-purple-100 text-purple-600'
                      }`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">
                        {price === 0 ? 'Gratis' : formatPrice(price)}
                      </span>
                      {price > 0 && (
                        <span className="text-muted-foreground">
                          /{isYearly ? 'tahun' : 'bulan'}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {plan.features.map((feature) => (
                        <div key={feature} className="flex items-start gap-2">
                          <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                      {plan.notIncluded.map((feature) => (
                        <div key={feature} className="flex items-start gap-2 opacity-50">
                          <span className="h-5 w-5 mt-0.5 flex-shrink-0 text-center text-muted-foreground">×</span>
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className={`w-full ${
                        plan.popular
                          ? 'bg-primary'
                          : plan.id === 'free'
                          ? 'bg-secondary text-secondary-foreground'
                          : ''
                      }`}
                      variant={plan.id === 'free' ? 'secondary' : 'default'}
                      asChild
                    >
                      <Link href={plan.id === 'free' ? '/auth/signup' : '/payment?plan=' + plan.id + '&billing=' + billingCycle}>
                        {plan.id === 'free' ? 'Mulai Gratis' : 'Pilih ' + plan.name}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>

          {/* FAQ Section */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Pertanyaan yang Sering Diajukan</h2>
              <p className="text-muted-foreground">
                Temukan jawaban untuk pertanyaan umum tentang pricing kami
              </p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              {faqs.map((faq, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-lg">{faq.question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-muted rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold mb-2">
              Masih punya pertanyaan?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Tim kami siap membantu Anda menemukan plan yang tepat untuk kebutuhan bisnis Anda.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link href="/contact">Hubungi Kami</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/demo">Request Demo</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}