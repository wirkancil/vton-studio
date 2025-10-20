'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UploadComponent } from '@/components/ui/upload'
import { Camera, Search, Plus, Filter, Shirt, Package, Star, MoreHorizontal, Trash2, Edit, Eye } from 'lucide-react'
import { getWardrobeItems, addWardrobeItem, updateWardrobeItem, deleteWardrobeItem, toggleFavorite } from '@/lib/wardrobe-data'
import { createClient } from '@/lib/supabase/client'
import { WardrobeItem } from '@/lib/wardrobe-data'
import { GarmentDetailModal } from '@/components/garment/garment-detail-modal'

// Define types for our data
interface Category {
  id: string
  name: string
}

export default function WardrobePage() {
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([])
  const [filteredItems, setFilteredItems] = useState<WardrobeItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedSize, setSelectedSize] = useState<string>('all')
  const [selectedColor, setSelectedColor] = useState<string>('all')
  const [isAddingItem, setIsAddingItem] = useState(false)
  const [newItem, setNewItem] = useState<Partial<WardrobeItem>>({
    name: '',
    description: '',
    image_url: '',
    category: '',
    color: '',
    size: '',
    brand: '',
    is_favorite: false
  })
  const [userId, setUserId] = useState<string | null>(null)
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null)

  useEffect(() => {
    const fetchWardrobeData = async () => {
      try {
        // Get current user
        const supabase = createClient()
        const { data: authData } = await supabase.auth.getUser()

        if (authData.user) {
          setUserId(authData.user.id)

          // Fetch wardrobe items
          const itemsData = await getWardrobeItems(authData.user.id)
          setWardrobeItems(itemsData)
          setFilteredItems(itemsData)

          // Extract unique categories
          const uniqueCategories = [...new Set(itemsData.map(item => item.category))]
          setCategories(uniqueCategories.map(cat => ({ id: cat, name: cat })))
        }
      } catch (error) {
        console.error('Error fetching wardrobe data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchWardrobeData()
  }, [])

  const router = useRouter()
  const [activeTab, setActiveTab] = useState('all')

  // Get user ID on component mount
  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        setUserId(user.id)
        // Fetch wardrobe items for this user
        const items = await getWardrobeItems(user.id)
        setWardrobeItems(items)
        setFilteredItems(items)
        setLoading(false)
      } else {
        // Redirect to login if no user
        router.push('/auth/login')
      }
    }

    getUser()
  }, [router])

  useEffect(() => {
    // Filter items based on search and filters
    let filtered = wardrobeItems
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory)
    }
    
    // Filter by size
    if (selectedSize !== 'all') {
      filtered = filtered.filter(item => item.size === selectedSize)
    }
    
    // Filter by color
    if (selectedColor !== 'all') {
      filtered = filtered.filter(item => item.color === selectedColor)
    }
    
    // Filter by tab
    if (activeTab === 'favorites') {
      filtered = filtered.filter(item => item.is_favorite)
    }
    
    setFilteredItems(filtered)
  }, [wardrobeItems, searchTerm, selectedCategory, selectedSize, selectedColor, activeTab])

  const handleImageUpload = (imageUrl: string) => {
    setNewItem(prev => ({ ...prev, image_url: imageUrl }))
  }

  const handleAddItem = async () => {
    if (!userId || !newItem.name || !newItem.image_url) return
    
    try {
      const itemToAdd = {
        ...newItem,
        user_id: userId,
        category: newItem.category || 'Other',
        color: newItem.color || 'Unknown',
        size: newItem.size || 'One Size',
        brand: newItem.brand || 'Unknown',
        description: newItem.description || '',
        is_favorite: newItem.is_favorite || false
      } as WardrobeItem
      
      const addedItem = await addWardrobeItem(itemToAdd)
      if (addedItem) {
        setWardrobeItems(prev => [...prev, addedItem])
        setNewItem({
          name: '',
          description: '',
          image_url: '',
          category: '',
          color: '',
          size: '',
          brand: '',
          is_favorite: false
        })
        setIsAddingItem(false)
      }
    } catch (error) {
      console.error('Error adding wardrobe item:', error)
    }
  }

  const handleEditItem = async () => {
    if (!editingItem) return
    
    try {
      const updatedItem = await updateWardrobeItem(editingItem)
      if (updatedItem) {
        setWardrobeItems(prev => 
          prev.map(item => item.id === updatedItem.id ? updatedItem : item)
        )
        setEditingItem(null)
      }
    } catch (error) {
      console.error('Error updating wardrobe item:', error)
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus item ini?')) return
    
    try {
      await deleteWardrobeItem(itemId)
      setWardrobeItems(prev => prev.filter(item => item.id !== itemId))
    } catch (error) {
      console.error('Error deleting wardrobe item:', error)
    }
  }

  const toggleFavorite = async (itemId: string, isFavorite: boolean) => {
    try {
      const itemToUpdate = wardrobeItems.find(item => item.id === itemId)
      if (itemToUpdate) {
        const updatedItem = await updateWardrobeItem({
          ...itemToUpdate,
          is_favorite: !isFavorite
        })
        if (updatedItem) {
          setWardrobeItems(prev => 
            prev.map(item => item.id === itemId ? updatedItem : item)
          )
        }
      }
    } catch (error) {
      console.error('Error updating favorite status:', error)
    }
  }

  const openDetailModal = (item: WardrobeItem) => {
    setSelectedItem(item)
    setIsDetailModalOpen(true)
  }

  const handleToggleFavorite = async (itemId: string, isFavorite: boolean) => {
    try {
      await toggleFavorite(itemId, !isFavorite)
      setWardrobeItems(prev => 
        prev.map(item => 
          item.id === itemId ? { ...item, is_favorite: !isFavorite } : item
        )
      )
      if (selectedItem && selectedItem.id === itemId) {
        setSelectedItem({ ...selectedItem, is_favorite: !isFavorite })
      }
    } catch (error) {
      console.error('Error updating favorite status:', error)
    }
  }

  // Get unique sizes from items
  const sizes = [...new Set(wardrobeItems.map(item => item.size))]
  
  // Get unique colors from items
  const colors = [...new Set(wardrobeItems.map(item => item.color))]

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

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Wardrobe</h2>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setIsAddingItem(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Item
          </Button>
        </div>
      </div>

      {/* Add Item Modal */}
      {isAddingItem && (
        <Card>
          <CardHeader>
            <CardTitle>Tambah Item Baru</CardTitle>
            <CardDescription>Tambahkan pakaian baru ke koleksi wardrobe Anda</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-name">Nama</Label>
                <Input
                  id="item-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Nama pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-brand">Merek</Label>
                <Input
                  id="item-brand"
                  value={newItem.brand}
                  onChange={(e) => setNewItem(prev => ({ ...prev, brand: e.target.value }))}
                  placeholder="Merek pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-category">Kategori</Label>
                <Select
                  value={newItem.category}
                  onValueChange={(value) => setNewItem(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Top">Atasan</SelectItem>
                    <SelectItem value="Bottom">Bawahan</SelectItem>
                    <SelectItem value="Dress">Dress</SelectItem>
                    <SelectItem value="Outerwear">Outerwear</SelectItem>
                    <SelectItem value="Shoes">Sepatu</SelectItem>
                    <SelectItem value="Accessories">Aksesori</SelectItem>
                    <SelectItem value="Other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-color">Warna</Label>
                <Input
                  id="item-color"
                  value={newItem.color}
                  onChange={(e) => setNewItem(prev => ({ ...prev, color: e.target.value }))}
                  placeholder="Warna pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-size">Ukuran</Label>
                <Input
                  id="item-size"
                  value={newItem.size}
                  onChange={(e) => setNewItem(prev => ({ ...prev, size: e.target.value }))}
                  placeholder="Ukuran pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-description">Deskripsi</Label>
                <Input
                  id="item-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Deskripsi pakaian"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Gambar</Label>
                <div className="flex items-center space-x-4">
                  {newItem.image_url ? (
                    <div className="w-24 h-24 rounded-md bg-gray-100 overflow-hidden">
                      <img src={newItem.image_url} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-md bg-gray-100 flex items-center justify-center">
                      <Camera className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                  <UploadComponent
                    onUploadComplete={handleImageUpload}
                    userId={userId || ''}
                    fileType="wardrobe"
                  >
                    <Button variant="outline">
                      <Camera className="h-4 w-4 mr-2" />
                      Upload Gambar
                    </Button>
                  </UploadComponent>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <Button variant="outline" onClick={() => setIsAddingItem(false)}>Batal</Button>
              <Button onClick={handleAddItem}>Tambah</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Item Modal */}
      {editingItem && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Item</CardTitle>
            <CardDescription>Ubah detail item wardrobe</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-item-name">Nama</Label>
                <Input
                  id="edit-item-name"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem(prev => prev ? { ...prev, name: e.target.value } : null)}
                  placeholder="Nama pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-item-brand">Merek</Label>
                <Input
                  id="edit-item-brand"
                  value={editingItem.brand}
                  onChange={(e) => setEditingItem(prev => prev ? { ...prev, brand: e.target.value } : null)}
                  placeholder="Merek pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-item-category">Kategori</Label>
                <Select
                  value={editingItem.category}
                  onValueChange={(value) => setEditingItem(prev => prev ? { ...prev, category: value } : null)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Top">Atasan</SelectItem>
                    <SelectItem value="Bottom">Bawahan</SelectItem>
                    <SelectItem value="Dress">Dress</SelectItem>
                    <SelectItem value="Outerwear">Outerwear</SelectItem>
                    <SelectItem value="Shoes">Sepatu</SelectItem>
                    <SelectItem value="Accessories">Aksesori</SelectItem>
                    <SelectItem value="Other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-item-color">Warna</Label>
                <Input
                  id="edit-item-color"
                  value={editingItem.color}
                  onChange={(e) => setEditingItem(prev => prev ? { ...prev, color: e.target.value } : null)}
                  placeholder="Warna pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-item-size">Ukuran</Label>
                <Input
                  id="edit-item-size"
                  value={editingItem.size}
                  onChange={(e) => setEditingItem(prev => prev ? { ...prev, size: e.target.value } : null)}
                  placeholder="Ukuran pakaian"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-item-description">Deskripsi</Label>
                <Input
                  id="edit-item-description"
                  value={editingItem.description}
                  onChange={(e) => setEditingItem(prev => prev ? { ...prev, description: e.target.value } : null)}
                  placeholder="Deskripsi pakaian"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <Button variant="outline" onClick={() => setEditingItem(null)}>Batal</Button>
              <Button onClick={handleEditItem}>Simpan</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Pencarian & Filter</CardTitle>
          <CardDescription>Cari dan filter item wardrobe Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari pakaian..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedSize} onValueChange={setSelectedSize}>
              <SelectTrigger>
                <SelectValue placeholder="Ukuran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Ukuran</SelectItem>
                {sizes.map((size) => (
                  <SelectItem key={size} value={size}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedColor} onValueChange={setSelectedColor}>
              <SelectTrigger>
                <SelectValue placeholder="Warna" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Warna</SelectItem>
                {colors.map((color) => (
                  <SelectItem key={color} value={color}>
                    {color}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Wardrobe Items */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="relative h-64">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 bg-white/80 hover:bg-white"
                    onClick={() => toggleFavorite(item.id, item.is_favorite)}
                  >
                    <Star className={`h-4 w-4 ${item.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                  </Button>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-lg">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">{item.brand}</p>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => openDetailModal(item)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => setEditingItem(item)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Kategori:</span>
                    <Badge variant="outline">{item.category}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Ukuran:</span>
                    <span>{item.size}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Warna:</span>
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 rounded-full mr-2 border border-gray-300"
                        style={{ backgroundColor: item.color.toLowerCase() }}
                      />
                      <span>{item.color}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-center">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/studio?item=${item.id}`}>
                      <Camera className="h-4 w-4 mr-2" />
                      Coba Try-On
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">Tidak ada item yang ditemukan</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedCategory !== 'all' || selectedSize !== 'all' || selectedColor !== 'all'
                ? 'Coba ubah filter atau kata kunci pencarian Anda'
                : 'Mulai dengan menambahkan item pakaian ke wardrobe Anda'}
            </p>
            {!searchTerm && selectedCategory === 'all' && selectedSize === 'all' && selectedColor === 'all' && (
              <Button onClick={() => setIsAddingItem(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Item Pertama
              </Button>
            )}
          </div>
        )}
      </div>
      
      {/* Garment Detail Modal */}
      {selectedItem && (
        <GarmentDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          item={selectedItem}
          onToggleFavorite={handleToggleFavorite}
        />
      )}
    </div>
  )
}