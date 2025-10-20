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
import { Progress } from '@/components/ui/progress'
import { Layout } from '@/components/layout/Layout'
import { Upload, Trash2, Plus, Search, Grid, List, User, Shirt, Sparkles, Download, RefreshCw, Clock, CheckCircle, XCircle } from 'lucide-react'
import { Database } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { User as SupabaseUser } from '@supabase/supabase-js'

interface Model {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  image_url: string;
  gender: string | null;
  created_at: string;
  updated_at: string;
}

interface WardrobeItem {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  image_url: string;
  category: string;
  brand: string | null;
  size: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
}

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

export default function StudioPage() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [models, setModels] = useState<Model[]>([])
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([])
  const [generations, setGenerations] = useState<Generation[]>([])
  const [selectedModel, setSelectedModel] = useState<Model | null>(null)
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [activeTab, setActiveTab] = useState('create')
  const [modelSearchTerm, setModelSearchTerm] = useState('')
  const [itemSearchTerm, setItemSearchTerm] = useState('')
  const [modelViewMode, setModelViewMode] = useState<'grid' | 'list'>('grid')
  const [itemViewMode, setItemViewMode] = useState<'grid' | 'list'>('grid')
  const [isModelDialogOpen, setIsModelDialogOpen] = useState(false)
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false)
  const [selectedModelFile, setSelectedModelFile] = useState<File | null>(null)
  const [selectedItemFile, setSelectedItemFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [modelName, setModelName] = useState('')
  const [modelDescription, setModelDescription] = useState('')
  const [modelGender, setModelGender] = useState('male')
  const [itemName, setItemName] = useState('')
  const [itemDescription, setItemDescription] = useState('')
  const [itemCategory, setItemCategory] = useState('')
  const [itemBrand, setItemBrand] = useState('')
  const [itemSize, setItemSize] = useState('')
  const [itemColor, setItemColor] = useState('')
  const [userCredits, setUserCredits] = useState(10) // Default credits

  useEffect(() => {
    const supabase = createClient()
    
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      
      if (session?.user) {
        // Fetch user's data
        fetchModels(session.user.id)
        fetchWardrobeItems(session.user.id)
        fetchGenerations(session.user.id)
        
        // Fetch user credits
        fetchUserCredits(session.user.id)
      }
      
      setLoading(false)
    }
    
    getInitialSession()
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      
      if (session?.user) {
        fetchModels(session.user.id)
        fetchWardrobeItems(session.user.id)
        fetchGenerations(session.user.id)
        fetchUserCredits(session.user.id)
      } else {
        // Clear data when user logs out
        setModels([])
        setWardrobeItems([])
        setGenerations([])
        setUserCredits(0)
      }
      
      setLoading(false)
    })
    
    return () => subscription.unsubscribe()
  }, [])

  const fetchModels = async (userId: string) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('models')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error fetching models:', error)
        setError(error.message)
        return
      }
      
      setModels(data || [])
    } catch (error) {
      console.error('Error fetching models:', error)
      setError('Failed to fetch models')
    }
  }

  const fetchWardrobeItems = async (userId: string) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('wardrobe_items')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error fetching wardrobe items:', error)
        setError(error.message)
        return
      }
      
      setWardrobeItems(data || [])
    } catch (error) {
      console.error('Error fetching wardrobe items:', error)
      setError('Failed to fetch wardrobe items')
    }
  }

  const fetchGenerations = async (userId: string) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('generations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error fetching generations:', error)
        setError(error.message)
        return
      }
      
      setGenerations(data || [])
    } catch (error) {
      console.error('Error fetching generations:', error)
      setError('Failed to fetch generations')
    }
  }

  const fetchUserCredits = async (userId: string) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user credits:', error)
        // If no record exists, create one with default credits
        if (error.code === 'PGRST116') {
          // No rows returned, create a new record
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert({ id: userId, credits: 10 })
            .select('credits')
            .single()

          if (insertError) {
            console.error('Error creating user profile:', insertError)
            return
          }

          setUserCredits(newProfile.credits)
        } else {
          setError(error.message)
        }
        return
      }

      setUserCredits(data.credits)
    } catch (error) {
      console.error('Error fetching user credits:', error)
      setError('Failed to fetch user credits')
    }
  }

  const handleGenerateTryOn = async () => {
    if (!selectedModel || !selectedItem || !user) return

    // Clear any previous errors
    setError(null)

    // Check if user has enough credits
    if (userCredits <= 0) {
      setError('❌ Kredit tidak cukup! Silakan beli kredit untuk melanjutkan generasi.')
      return
    }

    // Additional validation
    if (userCredits < 1) {
      setError('❌ Kredit tidak mencukupi. Minimal 1 kredit diperlukan untuk setiap generasi.')
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)
    
    try {
      // In a real app, this would call the generate-try-on API
      // const response = await fetch('/api/generate-try-on', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     modelId: selectedModel.id,
      //     itemId: selectedItem.id
           //   })
      // })
      
      // Simulate generation progress
      const interval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval)
            return 90
          }
          return prev + 10
        })
      }, 500)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 5000))
      
      clearInterval(interval)
      setGenerationProgress(100)
      
      // Add the new generation to the list
      const newGeneration: Generation = {
        id: Date.now().toString(),
        user_id: user.id,
        model_id: selectedModel.id,
        wardrobe_item_id: selectedItem.id,
        person_image_url: selectedModel.image_url,
        garment_image_url: selectedItem.image_url,
        status: 'completed',
        result_image_url: 'https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=300&h=400&fit=crop',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      setGenerations([newGeneration, ...generations])
      
      // Update user credits in the database
      try {
        const supabase = createClient()
        const newCreditsCount = userCredits - 1

        // Start a transaction to update credits and record transaction
        const { error: creditUpdateError } = await supabase
          .from('profiles')
          .update({ credits: newCreditsCount })
          .eq('id', user.id)

        if (creditUpdateError) {
          console.error('Error updating user credits:', creditUpdateError)
          setError('⚠️ Gagal memperbarui kredit. Silakan hubungi support.')
          return
        }

        // Record the credit transaction
        const { error: transactionError } = await supabase
          .from('credit_transactions')
          .insert({
            user_id: user.id,
            amount: -1,
            transaction_type: 'generation',
            description: `Virtual try-on generation: ${selectedModel.name} + ${selectedItem.name}`,
            reference_id: newGeneration.id
          })

        if (transactionError) {
          console.error('Error recording credit transaction:', transactionError)
          // Don't fail the whole process if transaction recording fails
        }

        setUserCredits(newCreditsCount)
        console.log(`✅ Successfully deducted 1 credit. Remaining credits: ${newCreditsCount}`)
      } catch (creditError) {
        console.error('Error updating user credits:', creditError)
        setError('⚠️ Terjadi kesalahan saat memperbarui kredit.')
      }
      
      // Reset form
      setTimeout(() => {
        setIsGenerating(false)
        setGenerationProgress(0)
        setActiveTab('history')
      }, 500)
    } catch (error) {
      console.error('Error generating try-on:', error)
      setIsGenerating(false)
    }
  }

  const handleModelFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedModelFile(e.target.files[0])
    }
  }

  const handleItemFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedItemFile(e.target.files[0])
    }
  }

  const handleModelUpload = async () => {
    if (!selectedModelFile || !modelName || !user) return
    
    setIsUploading(true)
    setUploadProgress(0)
    
    try {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval)
            return 90
          }
          return prev + 10
        })
      }, 200)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      clearInterval(interval)
      setUploadProgress(100)
      
      // Add the new model to the list
      const newModel: Model = {
        id: Date.now().toString(),
        user_id: user.id,
        name: modelName,
        description: modelDescription,
        gender: modelGender,
        image_url: URL.createObjectURL(selectedModelFile),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      setModels([newModel, ...models])
      
      // Reset form
      setTimeout(() => {
        setIsUploading(false)
        setIsModelDialogOpen(false)
        setSelectedModelFile(null)
        setModelName('')
        setModelDescription('')
        setModelGender('male')
        setUploadProgress(0)
      }, 500)
    } catch (error) {
      console.error('Error uploading model:', error)
      setIsUploading(false)
    }
  }

  const handleItemUpload = async () => {
    if (!selectedItemFile || !itemName || !itemCategory || !user) return
    
    setIsUploading(true)
    setUploadProgress(0)
    
    try {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval)
            return 90
          }
          return prev + 10
        })
      }, 200)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      clearInterval(interval)
      setUploadProgress(100)
      
      // Add the new item to the list
      const newItem: WardrobeItem = {
        id: Date.now().toString(),
        user_id: user.id,
        name: itemName,
        description: itemDescription,
        category: itemCategory,
        brand: itemBrand,
        size: itemSize,
        color: itemColor,
        image_url: URL.createObjectURL(selectedItemFile),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      setWardrobeItems([newItem, ...wardrobeItems])
      
      // Reset form
      setTimeout(() => {
        setIsUploading(false)
        setIsItemDialogOpen(false)
        setSelectedItemFile(null)
        setItemName('')
        setItemDescription('')
        setItemCategory('')
        setItemBrand('')
        setItemSize('')
        setItemColor('')
        setUploadProgress(0)
      }, 500)
    } catch (error) {
      console.error('Error uploading item:', error)
      setIsUploading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const filteredModels = models.filter(model => 
    model.name.toLowerCase().includes(modelSearchTerm.toLowerCase()) ||
    (model.description && model.description.toLowerCase().includes(modelSearchTerm.toLowerCase()))
  )

  const filteredItems = wardrobeItems.filter(item => 
    item.name.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
    (item.description && item.description.toLowerCase().includes(itemSearchTerm.toLowerCase()))
  )

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">VTON Studio</h1>
            <p className="text-muted-foreground">
              Create virtual try-ons with your models and clothing items
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`text-sm p-2 rounded-md ${
              userCredits <= 1
                ? 'bg-red-100 text-red-800 border border-red-200'
                : userCredits <= 5
                ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                : 'bg-green-100 text-green-800 border border-green-200'
            }`}>
              <span className="font-medium">💰 Kredit: {userCredits}</span>
              {userCredits <= 1 && <span className="ml-1 text-xs">(⚠️ Hampir habis)</span>}
              {userCredits <= 5 && userCredits > 1 && <span className="ml-1 text-xs">(Rendah)</span>}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => user && fetchUserCredits(user.id)}
              disabled={loading}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => window.location.href = '/dashboard'}
            >
              💳 Beli Kredit
            </Button>
          </div>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="create">Create Try-On</TabsTrigger>
            <TabsTrigger value="models">Manage Models</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="create" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2 h-5 w-5" />
                    Select Model
                  </CardTitle>
                  <CardDescription>
                    Choose a model image for the virtual try-on
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search models..."
                      className="pl-8"
                      value={modelSearchTerm}
                      onChange={(e) => setModelSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {filteredModels.length === 0 ? (
                      <div className="col-span-2 text-center py-4">
                        <p className="text-sm text-muted-foreground mb-2">No models found</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsModelDialogOpen(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Model
                        </Button>
                      </div>
                    ) : (
                      filteredModels.map((model) => (
                        <div
                          key={model.id}
                          className={`border rounded-md overflow-hidden cursor-pointer transition-all ${
                            selectedModel?.id === model.id
                              ? 'border-primary ring-2 ring-primary/20'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedModel(model)}
                        >
                          <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                            <img
                              src={model.image_url}
                              alt={model.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="p-2">
                            <p className="text-sm font-medium truncate">{model.name}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <Dialog open={isModelDialogOpen} onOpenChange={setIsModelDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Model
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Model</DialogTitle>
                        <DialogDescription>
                          Upload a new model image for virtual try-on
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="model-name">Name</Label>
                          <Input
                            id="model-name"
                            value={modelName}
                            onChange={(e) => setModelName(e.target.value)}
                            placeholder="e.g., Professional Headshot"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="model-description">Description</Label>
                          <Input
                            id="model-description"
                            value={modelDescription}
                            onChange={(e) => setModelDescription(e.target.value)}
                            placeholder="e.g., Business attire for professional settings"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="model-gender">Gender</Label>
                          <Select value={modelGender} onValueChange={setModelGender}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="model-image">Model Image</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
                            {selectedModelFile ? (
                              <div className="space-y-2">
                                <div className="mx-auto h-32 w-32 overflow-hidden rounded-md">
                                  <img
                                    src={URL.createObjectURL(selectedModelFile)}
                                    alt="Selected model"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <p className="text-sm text-gray-500">{selectedModelFile.name}</p>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedModelFile(null)}
                                >
                                  Remove
                                </Button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                <div className="text-sm text-gray-500">
                                  <label htmlFor="model-image-upload" className="cursor-pointer">
                                    <span className="font-medium text-primary">Click to upload</span> or drag and drop
                                  </label>
                                  <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
                                </div>
                                <input
                                  id="model-image-upload"
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  onChange={handleModelFileSelect}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        {isUploading && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Uploading</span>
                              <span>{uploadProgress}%</span>
                            </div>
                            <Progress value={uploadProgress} className="w-full" />
                          </div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setIsModelDialogOpen(false)}
                          disabled={isUploading}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleModelUpload}
                          disabled={!selectedModelFile || !modelName || isUploading}
                        >
                          {isUploading ? 'Uploading...' : 'Add Model'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shirt className="mr-2 h-5 w-5" />
                    Select Clothing Item
                  </CardTitle>
                  <CardDescription>
                    Choose a clothing item for the virtual try-on
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search items..."
                      className="pl-8"
                      value={itemSearchTerm}
                      onChange={(e) => setItemSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {filteredItems.length === 0 ? (
                      <div className="col-span-2 text-center py-4">
                        <p className="text-sm text-muted-foreground mb-2">No items found</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsItemDialogOpen(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Item
                        </Button>
                      </div>
                    ) : (
                      filteredItems.map((item) => (
                        <div
                          key={item.id}
                          className={`border rounded-md overflow-hidden cursor-pointer transition-all ${
                            selectedItem?.id === item.id
                              ? 'border-primary ring-2 ring-primary/20'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedItem(item)}
                        >
                          <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="p-2">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <Dialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Item
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Clothing Item</DialogTitle>
                        <DialogDescription>
                          Upload a new clothing item for virtual try-on
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="item-name">Name</Label>
                          <Input
                            id="item-name"
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)}
                            placeholder="e.g., Classic White Shirt"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="item-description">Description</Label>
                          <Input
                            id="item-description"
                            value={itemDescription}
                            onChange={(e) => setItemDescription(e.target.value)}
                            placeholder="e.g., A versatile white shirt for any occasion"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="item-category">Category</Label>
                          <Select value={itemCategory} onValueChange={setItemCategory}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="tops">Tops</SelectItem>
                              <SelectItem value="bottoms">Bottoms</SelectItem>
                              <SelectItem value="dresses">Dresses</SelectItem>
                              <SelectItem value="outerwear">Outerwear</SelectItem>
                              <SelectItem value="shoes">Shoes</SelectItem>
                              <SelectItem value="accessories">Accessories</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-2">
                            <Label htmlFor="item-brand">Brand</Label>
                            <Input
                              id="item-brand"
                              value={itemBrand}
                              onChange={(e) => setItemBrand(e.target.value)}
                              placeholder="e.g., Classic Brand"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="item-size">Size</Label>
                            <Input
                              id="item-size"
                              value={itemSize}
                              onChange={(e) => setItemSize(e.target.value)}
                              placeholder="e.g., M"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="item-color">Color</Label>
                          <Input
                            id="item-color"
                            value={itemColor}
                            onChange={(e) => setItemColor(e.target.value)}
                            placeholder="e.g., White"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="item-image">Item Image</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
                            {selectedItemFile ? (
                              <div className="space-y-2">
                                <div className="mx-auto h-32 w-32 overflow-hidden rounded-md">
                                  <img
                                    src={URL.createObjectURL(selectedItemFile)}
                                    alt="Selected item"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <p className="text-sm text-gray-500">{selectedItemFile.name}</p>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedItemFile(null)}
                                >
                                  Remove
                                </Button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                <div className="text-sm text-gray-500">
                                  <label htmlFor="item-image-upload" className="cursor-pointer">
                                    <span className="font-medium text-primary">Click to upload</span> or drag and drop
                                  </label>
                                  <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
                                </div>
                                <input
                                  id="item-image-upload"
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  onChange={handleItemFileSelect}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        {isUploading && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Uploading</span>
                              <span>{uploadProgress}%</span>
                            </div>
                            <Progress value={uploadProgress} className="w-full" />
                          </div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setIsItemDialogOpen(false)}
                          disabled={isUploading}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleItemUpload}
                          disabled={!selectedItemFile || !itemName || !itemCategory || isUploading}
                        >
                          {isUploading ? 'Uploading...' : 'Add Item'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate Try-On
                </CardTitle>
                <CardDescription>
                  Create a virtual try-on with your selected model and clothing item
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Selected Model</Label>
                    {selectedModel ? (
                      <div className="flex items-center space-x-2">
                        <div className="h-16 w-16 overflow-hidden rounded-md">
                          <img
                            src={selectedModel.image_url}
                            alt={selectedModel.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium">{selectedModel.name}</p>
                          <p className="text-sm text-muted-foreground">{selectedModel.description}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No model selected</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Selected Item</Label>
                    {selectedItem ? (
                      <div className="flex items-center space-x-2">
                        <div className="h-16 w-16 overflow-hidden rounded-md">
                          <img
                            src={selectedItem.image_url}
                            alt={selectedItem.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium">{selectedItem.name}</p>
                          <p className="text-sm text-muted-foreground">{selectedItem.description}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No item selected</p>
                    )}
                  </div>
                </div>
                
                {isGenerating && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Generating try-on...</span>
                      <span>{generationProgress}%</span>
                    </div>
                    <Progress value={generationProgress} className="w-full" />
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  onClick={handleGenerateTryOn}
                  disabled={!selectedModel || !selectedItem || isGenerating || userCredits <= 0}
                  className={`w-full ${
                    userCredits <= 0
                      ? 'bg-red-500 hover:bg-red-600'
                      : userCredits <= 5
                      ? 'bg-yellow-500 hover:bg-yellow-600'
                      : ''
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Membangkitkan...
                    </>
                  ) : userCredits <= 0 ? (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      ⚠️ Kredit Habis - Beli Kredit
                    </>
                  ) : userCredits <= 5 ? (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Try-On (1 Kredit - {userCredits} tersisa)
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Try-On (1 Kredit)
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="models" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Manage Models</CardTitle>
                <CardDescription>
                  View and manage your model images
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search models..."
                      className="pl-8"
                      value={modelSearchTerm}
                      onChange={(e) => setModelSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant={modelViewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setModelViewMode('grid')}
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={modelViewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setModelViewMode('list')}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                    <Dialog open={isModelDialogOpen} onOpenChange={setIsModelDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="mr-2 h-4 w-4" />
                          Add Model
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Add New Model</DialogTitle>
                          <DialogDescription>
                            Upload a new model image for virtual try-on
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="model-name">Name</Label>
                            <Input
                              id="model-name"
                              value={modelName}
                              onChange={(e) => setModelName(e.target.value)}
                              placeholder="e.g., Professional Headshot"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="model-description">Description</Label>
                            <Input
                              id="model-description"
                              value={modelDescription}
                              onChange={(e) => setModelDescription(e.target.value)}
                              placeholder="e.g., Business attire for professional settings"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="model-image">Model Image</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
                              {selectedModelFile ? (
                                <div className="space-y-2">
                                  <div className="mx-auto h-32 w-32 overflow-hidden rounded-md">
                                    <img
                                      src={URL.createObjectURL(selectedModelFile)}
                                      alt="Selected model"
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <p className="text-sm text-gray-500">{selectedModelFile.name}</p>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSelectedModelFile(null)}
                                  >
                                    Remove
                                  </Button>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                  <div className="text-sm text-gray-500">
                                    <label htmlFor="model-image-upload" className="cursor-pointer">
                                      <span className="font-medium text-primary">Click to upload</span> or drag and drop
                                    </label>
                                    <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
                                  </div>
                                  <input
                                    id="model-image-upload"
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleModelFileSelect}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                          {isUploading && (
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Uploading</span>
                                <span>{uploadProgress}%</span>
                              </div>
                              <Progress value={uploadProgress} className="w-full" />
                            </div>
                          )}
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setIsModelDialogOpen(false)}
                            disabled={isUploading}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleModelUpload}
                            disabled={!selectedModelFile || !modelName || isUploading}
                          >
                            {isUploading ? 'Uploading...' : 'Add Model'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                
                {modelViewMode === 'grid' ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredModels.length === 0 ? (
                      <div className="col-span-full text-center py-8">
                        <p className="text-muted-foreground mb-4">No models found</p>
                        <Button
                          onClick={() => setIsModelDialogOpen(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Your First Model
                        </Button>
                      </div>
                    ) : (
                      filteredModels.map((model) => (
                        <Card key={model.id} className="overflow-hidden">
                          <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                            <img
                              src={model.image_url}
                              alt={model.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <CardContent className="p-4">
                            <h3 className="font-medium truncate">{model.name}</h3>
                            <p className="text-sm text-muted-foreground truncate">{model.description}</p>
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-xs text-muted-foreground">
                                {formatDate(model.created_at)}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredModels.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground mb-4">No models found</p>
                        <Button
                          onClick={() => setIsModelDialogOpen(true)}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Your First Model
                        </Button>
                      </div>
                    ) : (
                      filteredModels.map((model) => (
                        <div key={model.id} className="flex items-center space-x-4 p-4 border rounded-md">
                          <div className="h-16 w-16 overflow-hidden rounded-md">
                            <img
                              src={model.image_url}
                              alt={model.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium">{model.name}</h3>
                            <p className="text-sm text-muted-foreground">{model.description}</p>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(model.created_at)}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Try-On History</CardTitle>
                <CardDescription>
                  View your previous virtual try-on generations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {generations.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No try-on history yet</p>
                    <Button
                      onClick={() => setActiveTab('create')}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Try-On
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {generations.map((generation) => {
                      const model = models.find(m => m.id === generation.model_id)
                      const item = wardrobeItems.find(i => i.id === generation.wardrobe_item_id)
                      
                      return (
                        <Card key={generation.id} className="overflow-hidden">
                          <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                            {generation.status === 'completed' && generation.result_image_url ? (
                              <img
                                src={generation.result_image_url}
                                alt="Generated try-on"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full">
                                {generation.status === 'processing' ? (
                                  <div className="text-center">
                                    <RefreshCw className="h-8 w-8 mx-auto mb-2 animate-spin text-primary" />
                                    <p className="text-sm text-muted-foreground">Processing...</p>
                                  </div>
                                ) : (
                                  <div className="text-center">
                                    <XCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
                                    <p className="text-sm text-muted-foreground">Failed</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(generation.status)}
                                <span className="text-sm font-medium capitalize">{generation.status}</span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(generation.created_at)}
                              </span>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm truncate">{model?.name || 'Unknown Model'}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Shirt className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm truncate">{item?.name || 'Unknown Item'}</span>
                              </div>
                            </div>
                            
                            {generation.status === 'completed' && (
                              <div className="flex space-x-2 mt-4">
                                <Button variant="outline" size="sm" className="flex-1">
                                  <Download className="mr-2 h-4 w-4" />
                                  Download
                                </Button>
                                <Button variant="outline" size="sm" className="flex-1">
                                  <RefreshCw className="mr-2 h-4 w-4" />
                                  Regenerate
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}