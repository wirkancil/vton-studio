'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Layout } from '@/components/layout/Layout'
import { Mail, Phone, MapPin, MessageSquare, Clock, ChevronRight } from 'lucide-react'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'general',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, category: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setIsSubmitting(false)
    setIsSubmitted(true)
    
    // Reset form after 3 seconds
    setTimeout(() => {
      setIsSubmitted(false)
      setFormData({
        name: '',
        email: '',
        subject: '',
        category: 'general',
        message: ''
      })
    }, 3000)
  }

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email',
      content: 'support@vtonstudio.id',
      description: 'Kami akan membalas dalam 24 jam'
    },
    {
      icon: Phone,
      title: 'Telepon',
      content: '+62 21 1234 5678',
      description: 'Senin - Jumat, 09:00 - 17:00 WIB'
    },
    {
      icon: MapPin,
      title: 'Kantor',
      content: 'Jakarta, Indonesia',
      description: 'Jl. Sudirman No. 123, Jakarta Pusat'
    },
    {
      icon: MessageSquare,
      title: 'Live Chat',
      content: 'Chat dengan tim kami',
      description: 'Tersedia Senin - Sabtu, 09:00 - 21:00 WIB'
    }
  ]

  const faqs = [
    {
      question: 'Bagaimana cara saya bisa mendapatkan bantuan teknis?',
      answer: 'Anda dapat menghubungi tim support kami melalui email di support@vtonstudio.id atau menggunakan live chat di website. Untuk pengguna plan Pro dan Enterprise, tersedia support prioritas.'
    },
    {
      question: 'Apakah VTON Studio tersedia untuk pengguna internasional?',
      answer: 'Saat ini VTON Studio fokus pada pasar Indonesia dengan dukungan bahasa Indonesia. Kami berencana untuk ekspansi ke pasar regional di masa depan.'
    },
    {
      question: 'Bagaimana cara kerja integrasi API untuk plan Enterprise?',
      answer: 'Plan Enterprise menyertakan akses API lengkap dengan dokumentasi teknis. Tim kami akan membantu proses integrasi dan menyediakan support teknis khusus.'
    }
  ]

  return (
    <Layout>
      <div className="container mx-auto py-6 px-4 md:px-6 lg:px-8">
        <div className="flex flex-col space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Hubungi Kami</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Tim kami siap membantu Anda dengan pertanyaan, masalah teknis, atau saran untuk VTON Studio.
            </p>
          </div>

          {/* Contact Info Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {contactInfo.map((info, index) => {
              const Icon = info.icon
              return (
                <Card key={index} className="text-center">
                  <CardHeader className="pb-3">
                    <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{info.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-medium">{info.content}</p>
                    <p className="text-sm text-muted-foreground mt-1">{info.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Contact Form and Info */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Kirim Pesan</CardTitle>
                  <CardDescription>
                    Isi formulir di bawah ini dan kami akan menghubungi Anda secepatnya.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isSubmitted ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail className="h-6 w-6 text-green-600" />
                      </div>
                      <h3 className="text-lg font-medium text-green-900 mb-2">Pesan Terkirim!</h3>
                      <p className="text-green-700">
                        Terima kasih telah menghubungi kami. Kami akan membalas pesan Anda dalam 24 jam.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="name">Nama Lengkap</Label>
                          <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="John Doe"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="john@example.com"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subjek</Label>
                        <Input
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          placeholder="Pertanyaan tentang plan Enterprise"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="category">Kategori</Label>
                        <Select value={formData.category} onValueChange={handleSelectChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kategori" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="general">Pertanyaan Umum</SelectItem>
                            <SelectItem value="technical">Dukungan Teknis</SelectItem>
                            <SelectItem value="billing">Tagihan & Pembayaran</SelectItem>
                            <SelectItem value="feature">Permintaan Fitur</SelectItem>
                            <SelectItem value="partnership">Kerjasama</SelectItem>
                            <SelectItem value="feedback">Feedback & Saran</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="message">Pesan</Label>
                        <Textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Jelaskan pertanyaan atau masalah Anda..."
                          rows={5}
                          required
                        />
                      </div>
                      
                      <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? 'Mengirim...' : 'Kirim Pesan'}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Office Hours and Additional Info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Jam Operasional
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Senin - Jumat</span>
                    <span className="font-medium">09:00 - 17:00 WIB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sabtu</span>
                    <span className="font-medium">09:00 - 15:00 WIB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Minggu</span>
                    <span className="font-medium">Tutup</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Link Cepat</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/pricing" className="flex items-center justify-between hover:text-primary">
                    <span>Pricing</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                  <Link href="/faq" className="flex items-center justify-between hover:text-primary">
                    <span>FAQ</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                  <Link href="/docs" className="flex items-center justify-between hover:text-primary">
                    <span>Dokumentasi</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                  <Link href="/demo" className="flex items-center justify-between hover:text-primary">
                    <span>Request Demo</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Pertanyaan Umum</h2>
              <p className="text-muted-foreground">
                Temukan jawaban cepat untuk pertanyaan yang sering diajukan
              </p>
            </div>
            
            <div className="grid gap-4 md:grid-cols-3">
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
            
            <div className="text-center">
              <Button variant="outline" asChild>
                <Link href="/faq">Lihat Semua FAQ</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}