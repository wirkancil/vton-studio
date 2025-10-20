'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Layout } from '@/components/layout/Layout'
import { Calendar, Download, Eye, Filter, Grid, List, RefreshCw, Trash2 } from 'lucide-react'
import { Database } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'

interface Generation {
  id: string;
  user_id: string;
  model_id: string | null;
  wardrobe_item_id: string | null;
  person_image_url: string | null;
  garment_image_url: string | null;
  result_image_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function HistoryPage() {
  const [user, setUser] = useState<User | null>(null)
  const [generations, setGenerations] = useState<Generation[]>([])
  const [filteredGenerations, setFilteredGenerations] = useState<Generation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedGeneration, setSelectedGeneration] = useState<Generation | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)

  useEffect(() => {
    // Check if user is logged in
    const supabase = createClient()
    
    // Get initial session
    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUser(user)
          // Fetch generations only after user is authenticated
          fetchGenerations(user.id)
        } else {
          // User is not authenticated
          // User will be redirected by middleware, no action needed
        }
      } catch (err) {
        console.error('Authentication check failed:', err)
        setIsLoading(false)
      }
    }
    
    getUser()
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user)
        fetchGenerations(session.user.id)
      } else {
        setUser(null)
        setGenerations([])
      }
    })
    
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    filterGenerations()
  }, [generations, searchTerm, statusFilter])

  const fetchGenerations = async (userId: string) => {
    try {
      setIsLoading(true)
      const supabase = createClient()
      
      const { data, error } = await supabase
        .from('generations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) {
        throw error
      }
      
      setGenerations(data || [])
    } catch (error) {
      console.error('Error fetching generations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterGenerations = () => {
    let filtered = generations
    
    if (searchTerm) {
      filtered = filtered.filter(gen => 
        gen.id.includes(searchTerm)
      )
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(gen => gen.status === statusFilter)
    }
    
    setFilteredGenerations(filtered)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default' as const
      case 'processing':
        return 'secondary' as const
      case 'failed':
        return 'destructive' as const
      default:
        return 'outline' as const
    }
  }

  const handleViewDetails = (generation: Generation) => {
    setSelectedGeneration(generation)
    setIsDetailDialogOpen(true)
  }

  const handleDownload = (imageUrl: string, name: string) => {
    // In a real app, this would download the image
    // For demo purposes, we'll just open the image in a new tab
    window.open(imageUrl, '_blank')
  }

  const handleRegenerate = (generation: Generation) => {
    // In a real app, this would navigate to the try-on page with the selected images
    console.log('Regenerating...', generation)
  }

  const handleDelete = async (id: string) => {
    // In a real app, this would delete the generation from the database
    console.log('Deleting generation...', id)
    setGenerations(generations.filter(gen => gen.id !== id))
  }

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Generation History</h1>
            <p className="text-muted-foreground">
              View and manage your past virtual try-on generations
            </p>
          </div>
        </div>
        
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by ID..."
                className="pl-8 w-[250px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            
            <Separator orientation="vertical" className="h-6" />
            
            <div className="flex items-center space-x-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : filteredGenerations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="mb-4">
              <Calendar className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No generation history yet</h3>
            <p className="text-muted-foreground mb-4">
              Your virtual try-on generations will appear here
            </p>
            <Button asChild>
              <a href="/try-on">Create Your First Try-On</a>
            </Button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
            {filteredGenerations.map((generation) => (
              <Card key={generation.id} className="overflow-hidden">
                <div className="aspect-video overflow-hidden bg-gray-100">
                  {generation.status === 'completed' && generation.result_image_url ? (
                    <img
                      src={generation.result_image_url}
                      alt="Generated result"
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                    />
                  ) : generation.status === 'processing' ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <p className="mb-2">Generation Failed</p>
                        <Button variant="outline" size="sm" onClick={() => handleRegenerate(generation)}>
                          <RefreshCw className="mr-2 h-3 w-3" />
                          Retry
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">Generation #{generation.id}</CardTitle>
                      <CardDescription className="flex items-center mt-1">
                        <Calendar className="mr-1 h-3 w-3" />
                        {formatDate(generation.created_at)}
                      </CardDescription>
                    </div>
                    <Badge variant={getStatusBadgeVariant(generation.status)}>
                      {generation.status.charAt(0).toUpperCase() + generation.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardFooter className="p-4 pt-0">
                  <div className="flex space-x-2 w-full">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleViewDetails(generation)}
                    >
                      <Eye className="mr-2 h-3 w-3" />
                      View
                    </Button>
                    {generation.status === 'completed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(generation.result_image_url!, `generation-${generation.id}`)}
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(generation.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
        
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Generation Details</DialogTitle>
              <DialogDescription>
                View details of your virtual try-on generation
              </DialogDescription>
            </DialogHeader>
            {selectedGeneration && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Person Image</Label>
                  <div className="aspect-square overflow-hidden rounded-md border">
                    {selectedGeneration.person_image_url ? (
                      <img
                        src={selectedGeneration.person_image_url}
                        alt="Person"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-gray-100">
                        <span className="text-gray-500">No image available</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Garment Image</Label>
                  <div className="aspect-square overflow-hidden rounded-md border">
                    {selectedGeneration.garment_image_url ? (
                      <img
                        src={selectedGeneration.garment_image_url}
                        alt="Garment"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-gray-100">
                        <span className="text-gray-500">No image available</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Result</Label>
                  <div className="aspect-square overflow-hidden rounded-md border">
                    {selectedGeneration.status === 'completed' && selectedGeneration.result_image_url ? (
                      <img
                        src={selectedGeneration.result_image_url}
                        alt="Result"
                        className="h-full w-full object-cover"
                      />
                    ) : selectedGeneration.status === 'processing' ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-500">
                        <p>Generation Failed</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                Close
              </Button>
              {selectedGeneration?.status === 'completed' && (
                <Button
                  onClick={() => handleDownload(selectedGeneration.result_image_url!, `generation-${selectedGeneration.id}`)}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              )}
              {selectedGeneration?.status === 'failed' && (
                <Button onClick={() => handleRegenerate(selectedGeneration)}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}