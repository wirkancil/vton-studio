"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { X, Star, Calendar, Hash } from "lucide-react"
import Link from "next/link"
import { WardrobeItem } from "@/lib/wardrobe-data"

interface GarmentDetailModalProps {
  item: WardrobeItem | null
  isOpen: boolean
  onClose: () => void
  onToggleFavorite: (itemId: string, isFavorite: boolean) => void
}

export function GarmentDetailModal({
  item,
  isOpen,
  onClose,
  onToggleFavorite,
}: GarmentDetailModalProps) {
  if (!item) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <DialogTitle className="text-xl">{item.name}</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Image Section */}
          <div className="relative">
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-auto rounded-lg object-cover"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 h-8 w-8 p-0 bg-white/80 hover:bg-white"
              onClick={() => onToggleFavorite(item.id, item.is_favorite)}
            >
              <Star className={`h-4 w-4 ${item.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
            </Button>
          </div>
          
          {/* Details Section */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium">{item.name}</h3>
              <p className="text-sm text-muted-foreground">{item.brand}</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Kategori:</span>
                <Badge variant="outline">{item.category}</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Ukuran:</span>
                <span className="text-sm">{item.size}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Warna:</span>
                <div className="flex items-center">
                  <div
                    className="w-4 h-4 rounded-full mr-2 border border-gray-300"
                    style={{ backgroundColor: item.color.toLowerCase() }}
                  />
                  <span className="text-sm">{item.color}</span>
                </div>
              </div>
              
              {item.description && (
                <div>
                  <span className="text-sm font-medium">Deskripsi:</span>
                  <p className="text-sm mt-1">{item.description}</p>
                </div>
              )}
              
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="h-3 w-3 mr-1" />
                Ditambahkan pada {formatDate(item.created_at)}
              </div>
              
              <div className="flex items-center text-sm text-muted-foreground">
                <Hash className="h-3 w-3 mr-1" />
                ID: {item.id}
              </div>
            </div>
            
            <div className="pt-4">
              <Button className="w-full" asChild>
                <Link href={`/studio?item=${item.id}`}>
                  Coba Try-On
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}