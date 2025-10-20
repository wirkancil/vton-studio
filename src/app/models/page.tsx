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
import { Upload, Trash2, Plus, Search, Grid, List, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getModels, addModel, deleteModel, searchModels } from '@/lib/model-data'
import { useRouter } from 'next/navigation'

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

export default function ModelsPage() {
  const [models, setModels] = useState<Model[]>([])
  const [filteredModels, setFilteredModels] = useState<Model[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [modelName, setModelName] = useState('')
  const [modelDescription, setModelDescription] = useState('')
  const [modelGender, setModelGender] = useState('male')

  const [userId, setUserId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Get the current user
    const getUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      setUserId(user.id)
      fetchModels(user.id)
    }

    getUser()
  }, [router])

  useEffect(() => {
    if (searchTerm && userId) {
      searchModels(userId, searchTerm).then(setFilteredModels)
    } else {
      setFilteredModels(models)
    }
  }, [models, searchTerm, userId])

  const fetchModels = async (id: string) => {
    try {
      const modelsData = await getModels(id)
      setModels(modelsData)
      setIsLoading(false)
    } catch (error) {
      console.error('Error fetching models:', error)
      setIsLoading(false)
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !modelName || !userId) return

    setIsUploading(true)
    setUploadProgress(0)

    try {
      setUploadProgress(25)

      // 1. Get a signed upload URL from the API
      const response = await fetch('/api/upload-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          fileType: 'model',
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get upload URL')
      }

      const { signedUrl, publicUrl } = await response.json()

      setUploadProgress(50)

      // 2. Upload the file to Supabase Storage
      const uploadResponse = await fetch(signedUrl, {
        method: 'PUT',
        body: selectedFile,
        headers: {
          'Content-Type': selectedFile.type,
        },
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file')
      }

      setUploadProgress(75)

      // 3. Create a record in the models table
      const newModel = await addModel({
        user_id: userId,
        name: modelName,
        description: modelDescription || null,
        image_url: publicUrl,
        gender: modelGender as 'male' | 'female' | 'other'
      })

      if (newModel) {
        setModels([newModel, ...models])
      }

      setUploadProgress(100)

      // Reset form
      setTimeout(() => {
        setIsUploading(false)
        setIsUploadDialogOpen(false)
        setSelectedFile(null)
        setModelName('')
        setModelDescription('')
        setModelGender('male')
        setUploadProgress(0)
      }, 500)
    } catch (error) {
      console.error('Error uploading model:', error)
      alert('Upload failed: ' + (error as Error).message)
      setIsUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!userId) return
    
    try {
      const success = await deleteModel(id)
      if (success) {
        setModels(models.filter(model => model.id !== id))
      }
    } catch (error) {
      console.error('Error deleting model:', error)
    }
  }

  return (
    <Layout>
      <div className="container mx-auto py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Model Images</h1>
            <p className="text-muted-foreground">
              Manage your model images for virtual try-on
            </p>
          </div>
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button>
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
                    {selectedFile ? (
                      <div className="space-y-2">
                        <div className="mx-auto h-32 w-32 overflow-hidden rounded-md">
                          <img
                            src={URL.createObjectURL(selectedFile)}
                            alt="Selected model"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="text-sm text-gray-500">{selectedFile.name}</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedFile(null)}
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
                          onChange={handleFileSelect}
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
                  onClick={() => setIsUploadDialogOpen(false)}
                  disabled={isUploading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || !modelName || isUploading}
                >
                  {isUploading ? 'Uploading...' : 'Add Model'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search models..."
                className="pl-8 w-[250px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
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
        ) : filteredModels.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="mb-4">
              <User className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No model images yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your first model image to start creating virtual try-ons
            </p>
            <Button onClick={() => setIsUploadDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Model
            </Button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
            {filteredModels.map((model) => (
              <Card key={model.id} className="overflow-hidden">
                <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                  <img
                    src={model.image_url}
                    alt={model.name}
                    className="h-full w-full object-cover transition-transform hover:scale-105"
                  />
                </div>
                <CardHeader className="p-4">
                  <CardTitle className="text-lg">{model.name}</CardTitle>
                  <CardDescription>{model.description}</CardDescription>
                </CardHeader>
                <CardFooter className="p-4 pt-0">
                  <div className="flex justify-between items-center w-full">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(model.created_at)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(model.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}