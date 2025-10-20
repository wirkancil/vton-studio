'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Upload, X, AlertCircle } from 'lucide-react'

interface UploadProps {
  id: string
  accept?: string
  onChange: (file: File | null) => void
  value?: File | null
  disabled?: boolean
  className?: string
}

export function UploadComponent({ 
  id, 
  accept = 'image/*', 
  onChange, 
  value, 
  disabled = false,
  className = '' 
}: UploadProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragCounter = useRef(0)

  const validateFile = (file: File): boolean => {
    // Reset error state
    setError(null)
    
    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setError('File size exceeds 10MB limit')
      return false
    }
    
    // Check file type if accept is specified
    if (accept && accept !== '*') {
      const acceptedTypes = accept.split(',').map(type => type.trim())
      const fileType = file.type
      
      const isAccepted = acceptedTypes.some(acceptedType => {
        if (acceptedType.endsWith('/*')) {
          return fileType.startsWith(acceptedType.slice(0, -2))
        }
        return fileType === acceptedType
      })
      
      if (!isAccepted) {
        setError(`File type not supported. Please upload ${accept.replace('*', 'files')}`)
        return false
      }
    }
    
    return true
  }
  
  const processFile = (file: File) => {
    if (validateFile(file)) {
      try {
        const filePreview = URL.createObjectURL(file)
        setPreview(filePreview)
        onChange(file)
      } catch (err) {
        setError('Failed to process file')
        console.error('Error processing file:', err)
      }
    }
  }
  
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null
    
    if (file) {
      processFile(file)
    }
  }

  const handleRemove = () => {
    setPreview(null)
    setError(null)
    onChange(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click()
    }
  }
  
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current += 1
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true)
    }
  }, [])
  
  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current -= 1
    if (dragCounter.current === 0) {
      setIsDragging(false)
    }
  }, [])
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])
  
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    dragCounter.current = 0
    
    if (disabled) return
    
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      processFile(files[0])
    }
  }, [disabled])

  return (
    <div className={`space-y-2 ${className}`}>
      {value && preview ? (
        <div className="space-y-2">
          <div className="mx-auto h-32 w-32 overflow-hidden rounded-md">
            <img
              src={preview}
              alt="Selected file"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="text-sm text-gray-500">{value.name}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRemove}
            disabled={disabled}
          >
            <X className="mr-2 h-4 w-4" />
            Remove
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <div
            onClick={handleClick}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
              isDragging 
                ? 'border-primary bg-primary/10' 
                : 'border-gray-300 hover:border-gray-400'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="text-sm text-gray-500 mt-2">
              <label htmlFor={id} className="cursor-pointer">
                <span className="font-medium text-primary">Click to upload</span> or drag and drop
              </label>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {accept === 'image/*' ? 'PNG, JPG, GIF up to 10MB' : 'File up to 10MB'}
            </p>
          </div>
          <input
            ref={fileInputRef}
            id={id}
            type="file"
            className="hidden"
            accept={accept}
            onChange={handleFileSelect}
            disabled={disabled}
          />
        </div>
      )}
      
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 mt-2">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}

export default UploadComponent