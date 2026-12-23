import { useState, useMemo, type FormEvent } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  useProducts,
  useAddProduct,
  useUpdateProduct,
  useDeleteProduct,
} from '../../hooks/useProducts'
import { uploadMediaFile } from '../../lib/supabase'
import type {
  BridalProduct,
  BridalProductInput,
  ProductType,
} from '../../types/product'
import {
  SILHOUETTE_OPTIONS,
  OCCASION_OPTIONS,
  SIZE_OPTIONS,
  COLOR_PRESETS,
  BADGE_SUGGESTIONS,
} from '../../constants/bridalOptions'
import {
  formatRp,
  calculateDiscountPercent,
  generateProductCode,
  generateAutoProductTitle,
} from '../../utils/bridalPricing'
import { getColorNameSuggestion, normalizeHexColor } from '../../utils/colorUtils'
import {
  MAX_PRODUCT_IMAGES,
  moveProductImage,
  validateProductImage,
  validateProductVideo,
  validateProductVideoDuration,
} from '../../utils/productMedia'
import { slugify } from '../../utils/seoUtils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Plus,
  Pencil,
  Trash,
  Dress,
  Tag,
  MagnifyingGlass,
  X,
  List,
  SquaresFour,
  Sparkle,
  Faders,
  ArrowLeft,
  Eye,
  UploadSimple,
  TrashSimple,
  FolderPlus,
  Files,
  ShieldCheck,
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23d6d3d1'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1' d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' /%3E%3C/svg%3E"

function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    const objectUrl = URL.createObjectURL(file)
    const cleanup = () => {
      video.onloadedmetadata = null
      video.onerror = null
      URL.revokeObjectURL(objectUrl)
    }

    video.preload = 'metadata'
    video.onloadedmetadata = () => {
      const duration = video.duration
      cleanup()
      resolve(duration)
    }
    video.onerror = () => {
      cleanup()
      reject(new Error('Could not read video duration. Please try another file.'))
    }
    video.src = objectUrl
  })
}

export default function AdminProducts() {
  const { data: products = [] } = useProducts()
  const addProductMutation = useAddProduct()
  const updateProductMutation = useUpdateProduct()
  const deleteProductMutation = useDeleteProduct()

  const [editingProduct, setEditingProduct] = useState<BridalProduct | null>(null)
  const [viewingProduct, setViewingProduct] = useState<BridalProduct | null>(null)
  const [showForm, setShowForm] = useState(false)

  // Search, View Mode & Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [filterType, setFilterType] = useState<'all' | ProductType>('all')
  const [filterSilhouette, setFilterSilhouette] = useState<string>('all')
  const [filterOccasion, setFilterOccasion] = useState<string>('all')
  const [filterLive, setFilterLive] = useState<'all' | 'live' | 'offline'>('all')

  // Form controlled states
  const [formProductType, setFormProductType] = useState<ProductType>('wedding_gown')
  const [formCode, setFormCode] = useState('')
  const [formTitle, setFormTitle] = useState('')
  const [formSilhouette, setFormSilhouette] = useState('')
  const [formOccasion, setFormOccasion] = useState('')
  const [formShowSilhouette, setFormShowSilhouette] = useState(true)
  const [formShowOccasion, setFormShowOccasion] = useState(true)
  const [formColorName, setFormColorName] = useState('Ivory & Warm Champagne')
  const [formColorHex, setFormColorHex] = useState('#F5EDE6')
  const [formBadge, setFormBadge] = useState('Best Seller')
  const [formRentalPrice, setFormRentalPrice] = useState<number>(5500000)
  const [formOrigRentalPrice, setFormOrigRentalPrice] = useState<string>('6800000')
  const [formDeposit, setFormDeposit] = useState<number>(1200000)
  const [formIsRentalAvail, setFormIsRentalAvail] = useState(true)
  const [formRentedCount, setFormRentedCount] = useState<number>(0)
  const [formSizes, setFormSizes] = useState<string[]>(['XS', 'S', 'M', 'L', 'Custom'])
  const [formIsLive, setFormIsLive] = useState(true)
  const [formStoreCode, setFormStoreCode] = useState('EB_ATELIER')
  const [formPickupSla, setFormPickupSla] = useState('3_day')
  const [formInStock, setFormInStock] = useState(true)
  const [formDescription, setFormDescription] = useState('')

  // Media Upload & Gallery Library States
  const [formImages, setFormImages] = useState<string[]>([])
  const [formVideoUrl, setFormVideoUrl] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [draggedImageIndex, setDraggedImageIndex] = useState<number | null>(null)
  const [imageToReplaceIndex, setImageToReplaceIndex] = useState<number | null>(null)
  const [uploadingMediaStatus, setUploadingMediaStatus] = useState('')
  const [showLibraryModal, setShowLibraryModal] = useState(false)

  const openCreateForm = () => {
    setEditingProduct(null)
    setFormProductType('wedding_gown')
    setFormCode(generateProductCode('wedding_gown', products.length + 1))
    setFormTitle('')
    setFormSilhouette('')
    setFormOccasion('')
    setFormShowSilhouette(true)
    setFormShowOccasion(true)
    setFormColorName('Ivory & Warm Champagne')
    setFormColorHex('#F5EDE6')
    setFormBadge('New Arrival')
    setFormRentalPrice(5500000)
    setFormOrigRentalPrice('6800000')
    setFormDeposit(1200000)
    setFormIsRentalAvail(true)
    setFormRentedCount(0)
    setFormSizes(['XS', 'S', 'M', 'L', 'Custom'])
    setFormIsLive(true)
    setFormStoreCode('EB_ATELIER')
    setFormPickupSla('3_day')
    setFormInStock(true)
    setFormDescription('')
    setFormImages([])
    setFormVideoUrl(null)
    setShowForm(true)
  }

  const openEditForm = (product: BridalProduct) => {
    setEditingProduct(product)
    setFormProductType(product.product_type)
    setFormCode(product.code)
    setFormTitle(product.title)
    setFormSilhouette(product.silhouette || '')
    setFormOccasion(product.occasion || '')
    setFormShowSilhouette(product.show_silhouette !== false)
    setFormShowOccasion(product.show_occasion !== false)
    const normalizedColorHex = normalizeHexColor(product.color_hex)
    const matchingPreset = COLOR_PRESETS.find(
      (color) => color.name.toLowerCase() === product.color_name.toLowerCase()
    )
    const hasPresetMismatch =
      matchingPreset && normalizeHexColor(matchingPreset.hex) !== normalizedColorHex
    setFormColorName(
      hasPresetMismatch
        ? getColorNameSuggestion(product.color_hex) || product.color_name
        : product.color_name
    )
    setFormColorHex(product.color_hex)
    setFormBadge(product.badge_label || '')
    setFormRentalPrice(product.rental_price)
    setFormOrigRentalPrice(
      product.original_rental_price ? String(product.original_rental_price) : ''
    )
    setFormDeposit(product.security_deposit)
    setFormIsRentalAvail(product.is_rental_available)
    setFormRentedCount(product.rented_count || 0)
    setFormSizes(
      product.sizes_available && product.sizes_available.length > 0
        ? product.sizes_available
        : ['S', 'M', 'L']
    )
    setFormIsLive(product.is_live !== false)
    setFormStoreCode(product.store_code || 'EB_ATELIER')
    setFormPickupSla(product.pickup_sla || '3_day')
    setFormInStock(product.in_stock !== false)
    setFormDescription(product.description || '')
    setFormImages(product.images || [])
    setFormVideoUrl(product.video_url || null)
    setShowForm(true)
  }

  const handleToggleSize = (size: string) => {
    setFormSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    )
  }

  const handleColorHexChange = (value: string) => {
    setFormColorHex(value)
    setFormColorName(getColorNameSuggestion(value) || 'Custom color')
  }

  const handleColorNameChange = (value: string) => {
    const preset = COLOR_PRESETS.find(
      (color) => color.name.toLowerCase() === value.trim().toLowerCase()
    )

    if (preset) {
      setFormColorName(preset.name)
      setFormColorHex(preset.hex)
      return
    }

    setFormColorName(value)
  }

  const handleImageFiles = async (
    files: File[] | FileList | null,
    replaceIndex: number | null = null
  ) => {
    const selectedFiles = Array.from(files || [])
    if (selectedFiles.length === 0) return
    if (uploadingMediaStatus) return

    if (replaceIndex === null && formImages.length + selectedFiles.length > MAX_PRODUCT_IMAGES) {
      const remaining = Math.max(0, MAX_PRODUCT_IMAGES - formImages.length)
      toast.error(`You can add up to ${remaining} more photo${remaining === 1 ? '' : 's'}.`)
      return
    }

    if (replaceIndex !== null && selectedFiles.length !== 1) {
      toast.error('Choose one photo to replace the selected image.')
      return
    }

    const invalidFile = selectedFiles
      .map((file) => ({ file, error: validateProductImage(file) }))
      .find(({ error }) => error)
    if (invalidFile) {
      toast.error(`${invalidFile.file.name}: ${invalidFile.error}`)
      return
    }

    setUploadingMediaStatus('Preparing photo upload...')
    try {
      for (let index = 0; index < selectedFiles.length; index += 1) {
        const file = selectedFiles[index]
        setUploadingMediaStatus(`Uploading photo ${index + 1} of ${selectedFiles.length}...`)
        const publicUrl = await uploadMediaFile(file, 'products')
        if (replaceIndex === null) {
          setFormImages((current) => [...current, publicUrl])
        } else {
          setFormImages((current) =>
            current.map((image, currentIndex) =>
              currentIndex === replaceIndex ? publicUrl : image
            )
          )
        }
      }
      toast.success(
        replaceIndex === null
          ? `${selectedFiles.length} photo${selectedFiles.length === 1 ? '' : 's'} uploaded.`
          : 'Photo replaced.'
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload photo.')
    } finally {
      setUploadingMediaStatus('')
    }
  }

  const handleVideoFile = async (file: File | undefined) => {
    if (!file || uploadingMediaStatus) return
    const validationError = validateProductVideo(file)
    if (validationError) {
      toast.error(validationError)
      return
    }

    setUploadingMediaStatus('Checking video...')
    try {
      const duration = await readVideoDuration(file)
      const durationError = validateProductVideoDuration(duration)
      if (durationError) {
        toast.error(durationError)
        return
      }

      setUploadingMediaStatus('Uploading video...')
      const publicUrl = await uploadMediaFile(file, 'products')
      setFormVideoUrl(publicUrl)
      toast.success('Product video uploaded.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to upload video.')
    } finally {
      setUploadingMediaStatus('')
    }
  }

  const moveImage = (fromIndex: number, toIndex: number) => {
    setFormImages((current) => moveProductImage(current, fromIndex, toIndex))
  }

  const addImageFromLibrary = (imageUrl: string) => {
    if (formImages.includes(imageUrl)) {
      toast.info('This photo is already in the gallery.')
      return
    }
    if (formImages.length >= MAX_PRODUCT_IMAGES) {
      toast.error(`A product can have up to ${MAX_PRODUCT_IMAGES} photos.`)
      return
    }
    setFormImages((current) => [...current, imageUrl])
    setShowLibraryModal(false)
    toast.success('Photo added to gallery.')
  }

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault()

    if (uploadingMediaStatus) {
      toast.error('Please wait for media uploads to finish before saving.')
      return
    }
    if (!formTitle.trim()) {
      toast.error('Gown / Dress Name is required.')
      return
    }
    if (!formColorName.trim()) {
      toast.error('Color shade name is required.')
      return
    }
    const normalizedColorHex = normalizeHexColor(formColorHex)
    if (!normalizedColorHex) {
      toast.error('Please enter a valid 3- or 6-digit HEX color code (e.g. #A7C7E7).')
      return
    }
    if (formSizes.length === 0) {
      toast.error('Please select at least one available size.')
      return
    }

    const imagesList = formImages.map((image) => image.trim()).filter(Boolean)

    const payload: BridalProductInput = {
      code: formCode.trim() || generateProductCode(formProductType, products.length + 1),
      title: formTitle.trim(),
      slug: editingProduct?.slug || slugify(formTitle),
      product_type: formProductType,
      silhouette: formSilhouette.trim(),
      occasion: formOccasion.trim(),
      show_silhouette: formShowSilhouette,
      show_occasion: formShowOccasion,
      color_name: formColorName.trim(),
      color_hex: normalizedColorHex,
      rental_price: Number(formRentalPrice) || 0,
      original_rental_price: formOrigRentalPrice ? Number(formOrigRentalPrice) : null,
      security_deposit: Number(formDeposit) || 0,
      is_rental_available: formIsRentalAvail,
      badge_label: formBadge.trim(),
      images: imagesList,
      video_url: formVideoUrl,
      description: formDescription.trim(),
      rating: editingProduct?.rating ?? 5.0,
      reviews_count: editingProduct?.reviews_count ?? 12,
      rented_count: Number(formRentedCount) || 0,
      sizes_available: formSizes,
      is_live: formIsLive,
      store_code: formStoreCode.trim() || 'EB_ATELIER',
      pickup_sla: formPickupSla,
      in_stock: formInStock,
    }

    try {
      if (editingProduct) {
        await updateProductMutation.mutateAsync({
          ...payload,
          id: editingProduct.id,
          created_at: editingProduct.created_at,
        })
        toast.success(`Updated "${payload.title}" successfully!`)
      } else {
        await addProductMutation.mutateAsync(payload)
        toast.success(`Added "${payload.title}" to catalog!`)
      }
      setShowForm(false)
      setEditingProduct(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save gown.')
    }
  }

  const handleDeleteProduct = async (product: BridalProduct) => {
    if (!window.confirm(`Delete "${product.title}" from the bridal catalog?`)) return
    try {
      await deleteProductMutation.mutateAsync(product.id)
      toast.success(`Removed "${product.title}" from catalog.`)
      if (viewingProduct?.id === product.id) {
        setViewingProduct(null)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete product.')
    }
  }

  // Filtered Products
  const silhouetteFilterOptions = useMemo(
    () =>
      Array.from(new Set([...SILHOUETTE_OPTIONS, ...products.map((item) => item.silhouette)]))
        .map((option) => option.trim())
        .filter(Boolean),
    [products]
  )
  const occasionFilterOptions = useMemo(
    () =>
      Array.from(new Set([...OCCASION_OPTIONS, ...products.map((item) => item.occasion)]))
        .map((option) => option.trim())
        .filter(Boolean),
    [products]
  )

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const q = searchQuery.toLowerCase().trim()
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.occasion.toLowerCase().includes(q) ||
        item.silhouette.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)

      const matchesType = filterType === 'all' || item.product_type === filterType
      const matchesSilhouette =
        filterSilhouette === 'all' || item.silhouette === filterSilhouette
      const matchesOccasion = filterOccasion === 'all' || item.occasion === filterOccasion
      const matchesLive =
        filterLive === 'all' ||
        (filterLive === 'live' ? item.is_live !== false : item.is_live === false)

      return (
        matchesQuery &&
        matchesType &&
        matchesSilhouette &&
        matchesOccasion &&
        matchesLive
      )
    })
  }, [products, searchQuery, filterType, filterSilhouette, filterOccasion, filterLive])

  // Summary Stats for Header Bar
  const avgRentalStat = useMemo(() => {
    const rentalGowns = products.filter((p) => p.is_rental_available && p.rental_price > 0)
    if (rentalGowns.length === 0) return null
    const avg =
      rentalGowns.reduce((acc, p) => acc + p.rental_price, 0) / rentalGowns.length
    return { avg: Math.round(avg), count: rentalGowns.length }
  }, [products])

  const rentalDiscountPreview = calculateDiscountPercent(
    Number(formOrigRentalPrice || 0),
    formRentalPrice
  )
  // Full-Page Detail View (when clicking "View Details" on a gown card)
  if (viewingProduct && !showForm) {
    const coverImg = viewingProduct.images?.[0] || PLACEHOLDER_IMAGE
    const rentalDisc = calculateDiscountPercent(
      viewingProduct.original_rental_price,
      viewingProduct.rental_price
    )

    return (
      <div className="p-4 md:p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setViewingProduct(null)}
            className="inline-flex items-center gap-2 text-sm font-bold text-stone-600 hover:text-pink-600 transition-colors cursor-pointer"
          >
            <ArrowLeft size={18} weight="bold" />
            <span>Back to Bridal Catalog</span>
          </button>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const target = viewingProduct
                setViewingProduct(null)
                openEditForm(target)
              }}
            >
              <Pencil size={15} className="mr-1.5" /> Edit Gown
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteProduct(viewingProduct)}
            >
              <Trash size={15} className="mr-1.5" /> Delete
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden border border-stone-200 bg-white p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-3">
              <div className="aspect-[4/5] rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                <img
                  src={coverImg}
                  alt={viewingProduct.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {viewingProduct.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {viewingProduct.images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`${viewingProduct.title} ${i + 1}`}
                      className="aspect-square rounded-lg object-cover border border-stone-200"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 bg-stone-100 text-stone-700 rounded-md font-mono">
                  {viewingProduct.code}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-md border ${
                    viewingProduct.is_live !== false
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-stone-100 text-stone-500 border-stone-200'
                  }`}
                >
                  {viewingProduct.is_live !== false ? 'Live on Website' : 'Offline Draft'}
                </span>
                <span className="text-xs font-bold px-2.5 py-1 bg-pink-50 text-pink-700 border border-pink-200 rounded-md">
                  {viewingProduct.product_type === 'wedding_gown'
                    ? '👰 Wedding Gown'
                    : '✨ Party Dress'}
                </span>
                {viewingProduct.badge_label && (
                  <span className="text-xs font-bold px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-md">
                    ★ {viewingProduct.badge_label}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl font-extrabold text-stone-900">
                  {viewingProduct.title}
                </h1>
                <p className="text-xs font-mono text-stone-400 mt-1">
                  /products/{viewingProduct.slug}
                </p>
              </div>

              {/* Rental Pricing */}
              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 rounded-xl bg-pink-50/70 border border-pink-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-pink-800">
                      3-Day Couture Rental
                    </span>
                    {rentalDisc > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#ffd124] text-[#ee4d2d] rounded-sm">
                        -{rentalDisc}%
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-black text-pink-700">
                    {formatRp(viewingProduct.rental_price)}
                  </p>
                  {viewingProduct.original_rental_price && (
                    <p className="text-xs text-stone-400 line-through">
                      {formatRp(viewingProduct.original_rental_price)}
                    </p>
                  )}
                  <p className="text-[11px] font-semibold text-stone-600 pt-1">
                    🛡️ Refundable Deposit: {formatRp(viewingProduct.security_deposit)}
                  </p>
                </div>
              </div>

              {/* Technical Bridal Specifications */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs">
                {viewingProduct.silhouette && (
                  <div>
                    <span className="text-stone-400 font-semibold block">Silhouette</span>
                    <span className="font-bold text-stone-800 mt-0.5 block">
                      {viewingProduct.silhouette}
                    </span>
                  </div>
                )}
                {viewingProduct.occasion && (
                  <div>
                    <span className="text-stone-400 font-semibold block">Occasion</span>
                    <span className="font-bold text-stone-800 mt-0.5 block">
                      {viewingProduct.occasion}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-stone-400 font-semibold block">Color Shade</span>
                  <span className="font-bold text-stone-800 mt-0.5 flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded-full border border-stone-300 shrink-0"
                      style={{ backgroundColor: viewingProduct.color_hex }}
                    />
                    {viewingProduct.color_name}
                  </span>
                </div>
                <div>
                  <span className="text-stone-400 font-semibold block">Bookings</span>
                  <span className="font-bold text-stone-800 mt-0.5 block">
                    {viewingProduct.rented_count}x Rented
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-stone-700">Available Sizes:</span>
                  {viewingProduct.sizes_available.map((sz) => (
                    <span
                      key={sz}
                      className="px-2 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-200 font-bold"
                    >
                      {sz}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-stone-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Editorial Description
                </h4>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {viewingProduct.description}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            <Tag size={28} className="text-pink-500" />
            Product Catalog &amp; Pricing
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Manage wedding gowns, evening party dresses, 3-day rental rates, security deposits, and custom purchase pricing.
          </p>
        </div>

        {!showForm && (
          <Button
            onClick={openCreateForm}
            className="bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-xs transition-colors"
          >
            <Plus size={18} weight="bold" className="mr-2" />
            Add New Gown / Dress
          </Button>
        )}
      </div>

      {/* Inline Add / Edit Gown Card */}
      {showForm && (
        <Card className="p-6 border border-stone-200 bg-white shadow-xs space-y-6">
          <div className="flex justify-between items-center border-b border-stone-100 pb-4">
            <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              <Dress size={22} className="text-pink-500" weight="fill" />
              {editingProduct ? 'Edit Gown / Dress' : 'Add New Gown / Dress'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowForm(false)
                setEditingProduct(null)
              }}
              className="text-stone-400 hover:text-stone-700"
            >
              <X size={18} />
            </Button>
          </div>

          <form onSubmit={handleSaveProduct} className="space-y-5 max-w-4xl">
            {/* Collection Category Mode Switcher (Wedding Gown vs Party Dress) */}
            <div className="p-1.5 bg-stone-100/90 rounded-xl border border-stone-200/80 flex gap-1 max-w-md">
              <button
                type="button"
                onClick={() => {
                  setFormProductType('wedding_gown')
                  if (!editingProduct) {
                    setFormCode(generateProductCode('wedding_gown', products.length + 1))
                  }
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  formProductType === 'wedding_gown'
                    ? 'bg-white text-pink-700 shadow-xs border border-stone-200'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                👰 Wedding Gown
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormProductType('party_dress')
                  if (!editingProduct) {
                    setFormCode(generateProductCode('party_dress', products.length + 1))
                  }
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  formProductType === 'party_dress'
                    ? 'bg-white text-purple-700 shadow-xs border border-stone-200'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                ✨ Party &amp; Evening Dress
              </button>
            </div>

            {/* Row 1: Product Code, Badge Label, Rented Count, Website Visibility */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="code">Product Code (SKU) *</Label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormCode(
                        generateProductCode(
                          formProductType,
                          Math.floor(10 + Math.random() * 90)
                        )
                      )
                    }
                    className="text-[10px] flex items-center gap-1 text-pink-600 hover:text-pink-700 font-semibold px-2 py-0.5 bg-pink-50 hover:bg-pink-100 rounded-md transition-colors cursor-pointer"
                  >
                    <Sparkle size={12} weight="fill" /> Auto
                  </button>
                </div>
                <Input
                  id="code"
                  required
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  placeholder="e.g. EB-001"
                  className="font-mono font-bold"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="badge_label">Badge Label (Optional)</Label>
                <Input
                  id="badge_label"
                  list="bridal-badges-list"
                  value={formBadge}
                  onChange={(e) => setFormBadge(e.target.value)}
                  placeholder="e.g. Best Seller, Haute Couture"
                />
                <datalist id="bridal-badges-list">
                  {BADGE_SUGGESTIONS.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rented_count">Times Rented / Booked</Label>
                <Input
                  id="rented_count"
                  type="number"
                  min={0}
                  value={formRentedCount}
                  onChange={(e) => setFormRentedCount(parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2 flex flex-col justify-end pb-1">
                <Label>Website Status</Label>
                <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer select-none bg-stone-50 p-2.5 border border-stone-200 rounded-lg h-10">
                  <input
                    type="checkbox"
                    checked={formIsLive}
                    onChange={(e) => setFormIsLive(e.target.checked)}
                    className="w-4 h-4 text-pink-600 border-stone-300 rounded focus:ring-pink-500 cursor-pointer"
                  />
                  <span>Display on Website (Live)</span>
                </label>
              </div>
            </div>

            {/* Bridal Rental Pricing */}
            <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200/90 space-y-3">
              <div>
                <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  💎 Bridal Rental Pricing (IDR)
                </h4>
                <p className="text-[11px] text-amber-800/90 mt-0.5">
                  Configure the 3-day couture rental price and refundable security deposit.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-1">
                {/* 3-Day Couture Rental Box */}
                <div className="bg-white p-3.5 rounded-xl border border-amber-200/80 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-extrabold text-pink-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsRentalAvail}
                        onChange={(e) => setFormIsRentalAvail(e.target.checked)}
                        className="w-4 h-4 text-pink-600 rounded border-stone-300"
                      />
                      <span>3-Day Couture Rental</span>
                    </label>
                    {rentalDiscountPreview > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#ffd124] text-[#ee4d2d]">
                        Promo -{rentalDiscountPreview}%
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] text-stone-600">
                        3-Day Rental Price (Rp) *
                      </Label>
                      <Input
                        type="number"
                        required
                        value={formRentalPrice}
                        onChange={(e) => setFormRentalPrice(parseInt(e.target.value) || 0)}
                        placeholder="e.g. 5500000"
                        className="h-9 text-xs font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-stone-500">
                        Original Rental (Strikethrough)
                      </Label>
                      <Input
                        type="number"
                        value={formOrigRentalPrice}
                        onChange={(e) => setFormOrigRentalPrice(e.target.value)}
                        placeholder="Optional"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 pt-1 border-t border-stone-100">
                    <Label className="text-[11px] text-emerald-800 flex items-center gap-1">
                      <ShieldCheck size={14} weight="fill" className="text-emerald-600" />
                      Refundable Security Deposit (Rp) *
                    </Label>
                    <Input
                      type="number"
                      required
                      value={formDeposit}
                      onChange={(e) => setFormDeposit(parseInt(e.target.value) || 0)}
                      placeholder="e.g. 1200000"
                      className="h-9 text-xs font-semibold text-emerald-900"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Gown Name with Auto-Fill */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="title">Gown / Dress Name *</Label>
                <button
                  type="button"
                  onClick={() =>
                    setFormTitle(
                      generateAutoProductTitle(
                        formSilhouette,
                        formColorName,
                        formProductType
                      )
                    )
                  }
                  className="text-[10px] flex items-center gap-1 text-pink-600 hover:text-pink-700 font-semibold px-2 py-0.5 bg-pink-50 hover:bg-pink-100 rounded-md transition-colors cursor-pointer"
                >
                  <Sparkle size={12} weight="fill" /> Auto-fill
                </button>
              </div>
              <Input
                id="title"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. The Aurelia French Lace Ballgown"
                className="font-semibold"
              />
            </div>

            {/* Optional Specifications: Silhouette, Occasion, Color */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="silhouette">Silhouette (Optional)</Label>
                <Input
                  id="silhouette"
                  list="silhouette-suggestions"
                  value={formSilhouette}
                  onChange={(e) => setFormSilhouette(e.target.value)}
                  placeholder="Type or choose a silhouette"
                />
                <datalist id="silhouette-suggestions">
                  {SILHOUETTE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </datalist>
                <p className="text-[11px] text-stone-500">
                  Optional. Choose a suggestion or type your own.
                </p>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={formShowSilhouette}
                    onChange={(e) => setFormShowSilhouette(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-pink-600 focus:ring-pink-500"
                  />
                  Show Silhouette on storefront
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="occasion">Occasion (Optional)</Label>
                <Input
                  id="occasion"
                  list="occasion-suggestions"
                  value={formOccasion}
                  onChange={(e) => setFormOccasion(e.target.value)}
                  placeholder="Type or choose an occasion"
                />
                <datalist id="occasion-suggestions">
                  {OCCASION_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </datalist>
                <p className="text-[11px] text-stone-500">
                  Optional. Choose a suggestion or type your own.
                </p>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={formShowOccasion}
                    onChange={(e) => setFormShowOccasion(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-pink-600 focus:ring-pink-500"
                  />
                  Show Occasion on storefront
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="color_name">Color Name *</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHexColor(formColorHex) || '#F5EDE6'}
                      onChange={(e) => handleColorHexChange(e.target.value)}
                      aria-label="Pick swatch color"
                      className="h-10 w-11 p-1 rounded-lg border border-stone-200 bg-white cursor-pointer shrink-0"
                    />
                    <Input
                      id="color_name"
                      required
                      list="bridal-color-list"
                      value={formColorName}
                      onChange={(e) => handleColorNameChange(e.target.value)}
                      placeholder="e.g. Custom · Magenta"
                      className="h-10 text-sm"
                    />
                  </div>
                  <datalist id="bridal-color-list">
                    {COLOR_PRESETS.map((color) => (
                      <option key={color.name} value={color.name} />
                    ))}
                  </datalist>
                  <Input
                    id="color_hex"
                    value={formColorHex}
                    onChange={(e) => handleColorHexChange(e.target.value)}
                    placeholder="#A7C7E7 or #000"
                    maxLength={7}
                    aria-label="Color HEX code"
                    aria-invalid={!normalizeHexColor(formColorHex)}
                    className="h-9 font-mono text-xs uppercase"
                  />
                  <p
                    className={`text-[10px] ${
                      normalizeHexColor(formColorHex)
                        ? 'text-stone-500'
                        : 'text-red-600'
                    }`}
                  >
                    {normalizeHexColor(formColorHex)
                      ? 'HEX updates the suggested name. You can edit the name for your client.'
                      : 'Enter a valid HEX code, such as #A7C7E7 or #000.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Available Sizes */}
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label>Sizes Available *</Label>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {SIZE_OPTIONS.map((sz) => {
                    const active = formSizes.includes(sz)
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => handleToggleSize(sz)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-pink-600 text-white border-pink-600 shadow-2xs'
                            : 'bg-white text-stone-600 border-stone-200 hover:border-pink-300'
                        }`}
                      >
                        {sz}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Google Merchant & Local Boutique Inventory Settings */}
            <div className="p-4 bg-sky-50/70 rounded-xl border border-sky-200/90 space-y-3">
              <div>
                <h4 className="text-xs font-extrabold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
                  🌐 Google Merchant &amp; Local Boutique Inventory (Feed &amp; Schema.org)
                </h4>
                <p className="text-[11px] text-sky-800/90 mt-0.5">
                  Structured data attributes for Google Business Profile and Bridal Local Inventory Search.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="store_code" className="text-xs font-bold text-stone-800">
                    Store Code [store_code] *
                  </Label>
                  <Input
                    id="store_code"
                    required
                    value={formStoreCode}
                    onChange={(e) => setFormStoreCode(e.target.value)}
                    placeholder="EB_ATELIER"
                    className="h-9 text-xs font-mono font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pickup_sla" className="text-xs font-bold text-stone-800">
                    Fitting / Alteration SLA [pickup_sla]
                  </Label>
                  <select
                    id="pickup_sla"
                    value={formPickupSla}
                    onChange={(e) => setFormPickupSla(e.target.value)}
                    className="w-full px-3 py-1.5 border border-stone-200 rounded-lg text-xs bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 h-9 font-medium text-stone-800 cursor-pointer"
                  >
                    <option value="same_day">same_day (Ready for Fitting Today)</option>
                    <option value="next_day">next_day (H+1 Alteration Ready)</option>
                    <option value="2_day">2_day (2 Days Bespoke Prep)</option>
                    <option value="3_day">3_day (3 Days Couture Prep)</option>
                  </select>
                </div>

                <div className="space-y-1.5 flex flex-col justify-end pb-0.5">
                  <Label className="text-xs font-bold text-stone-800">
                    Availability [availability]
                  </Label>
                  <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer select-none bg-white p-2 border border-stone-200 rounded-lg h-9">
                    <input
                      type="checkbox"
                      checked={formInStock}
                      onChange={(e) => setFormInStock(e.target.checked)}
                      className="w-4 h-4 text-sky-600 border-stone-300 rounded focus:ring-sky-500 cursor-pointer"
                    />
                    <span>
                      Stock Status:{' '}
                      <span className="text-emerald-700 font-extrabold">in_stock</span>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Gown Description &amp; Styling Notes</Label>
              <Textarea
                id="description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="e.g. Handcrafted with delicate French Chantilly lace over sparkling organza, featuring an internal sweetheart corset and cathedral train."
                rows={3}
              />
            </div>

            {/* Product Photo Gallery & Video */}
            <div className="space-y-4">
              <div className="bg-pink-50/70 border border-pink-200 p-3.5 rounded-xl space-y-2 text-xs text-stone-700">
                <div className="flex items-center space-x-1.5 font-bold text-pink-900">
                  <Sparkle size={16} weight="fill" className="text-pink-600" />
                  <span>Product Photos &amp; Video</span>
                </div>
                <p className="text-[11px] text-stone-600">
                  Add up to 8 photos and 1 short video. The first photo is the cover shown in the catalog.
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-stone-800">Photo gallery</h4>
                  <p className="text-[11px] text-stone-500">
                    JPG, PNG, or WebP · up to 5 MB per photo
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                  {formImages.length}/{MAX_PRODUCT_IMAGES} photos
                </span>
              </div>

              {formImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {formImages.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      draggable={!uploadingMediaStatus && formImages.length > 1}
                      onDragStart={() => setDraggedImageIndex(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        if (draggedImageIndex !== null) {
                          moveImage(draggedImageIndex, index)
                        }
                        setDraggedImageIndex(null)
                      }}
                      onDragEnd={() => setDraggedImageIndex(null)}
                      className="overflow-hidden rounded-xl border border-stone-200 bg-white"
                    >
                      <div className="relative aspect-[4/5] bg-stone-100">
                        <img
                          src={image}
                          alt={`Product photo ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span
                          className={`absolute left-2 top-2 rounded-full px-2 py-1 text-[10px] font-bold ${
                            index === 0
                              ? 'bg-pink-600 text-white'
                              : 'bg-black/60 text-white'
                          }`}
                        >
                          {index === 0 ? 'Cover photo' : `Photo ${index + 1}`}
                        </span>
                      </div>
                      <div className="space-y-2 p-2">
                        {index !== 0 && (
                          <button
                            type="button"
                            disabled={Boolean(uploadingMediaStatus)}
                            onClick={() => moveImage(index, 0)}
                            className="w-full rounded-md bg-pink-50 px-2 py-1.5 text-[11px] font-bold text-pink-700 hover:bg-pink-100 disabled:opacity-50"
                          >
                            Make cover
                          </button>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <button
                            type="button"
                            disabled={Boolean(uploadingMediaStatus) || index === 0}
                            onClick={() => moveImage(index, index - 1)}
                            aria-label={`Move photo ${index + 1} earlier`}
                            className="rounded border border-stone-200 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50 disabled:opacity-40"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={
                              Boolean(uploadingMediaStatus) || index === formImages.length - 1
                            }
                            onClick={() => moveImage(index, index + 1)}
                            aria-label={`Move photo ${index + 1} later`}
                            className="rounded border border-stone-200 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50 disabled:opacity-40"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(uploadingMediaStatus)}
                            onClick={() => {
                              setImageToReplaceIndex(index)
                              document.getElementById('gown-image-replace')?.click()
                            }}
                            className="rounded border border-stone-200 px-2 py-1 text-[11px] font-semibold text-stone-600 hover:bg-stone-50 disabled:opacity-50"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(uploadingMediaStatus)}
                            onClick={() =>
                              setFormImages((current) =>
                                current.filter((_, currentIndex) => currentIndex !== index)
                              )
                            }
                            aria-label={`Remove photo ${index + 1}`}
                            className="rounded border border-red-100 px-2 py-1 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <TrashSimple size={14} weight="bold" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <input
                type="file"
                id="gown-gallery-upload"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.currentTarget.files || [])
                  e.currentTarget.value = ''
                  void handleImageFiles(files)
                }}
                className="hidden"
              />
              <input
                type="file"
                id="gown-image-replace"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const files = Array.from(e.currentTarget.files || [])
                  const replaceIndex = imageToReplaceIndex
                  e.currentTarget.value = ''
                  setImageToReplaceIndex(null)
                  void handleImageFiles(files, replaceIndex)
                }}
                className="hidden"
              />

              {formImages.length < MAX_PRODUCT_IMAGES ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    if (!uploadingMediaStatus) setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setIsDragging(false)
                    void handleImageFiles(e.dataTransfer.files)
                  }}
                  className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                    isDragging
                      ? 'border-pink-500 bg-pink-50'
                      : 'border-stone-200 bg-stone-50/50 hover:border-pink-300'
                  }`}
                >
                  <Files size={28} className="mx-auto mb-2 text-stone-400" />
                  <p className="text-xs font-semibold text-stone-700">
                    Drag photos here or choose from your device
                  </p>
                  <p className="mt-1 text-[10px] text-stone-500">
                    {MAX_PRODUCT_IMAGES - formImages.length} photo
                    {MAX_PRODUCT_IMAGES - formImages.length === 1 ? '' : 's'} remaining
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={Boolean(uploadingMediaStatus)}
                      onClick={() => document.getElementById('gown-gallery-upload')?.click()}
                      className="flex items-center gap-1.5 text-xs"
                    >
                      <UploadSimple size={14} weight="bold" />
                      Add photos
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={Boolean(uploadingMediaStatus)}
                      onClick={() => setShowLibraryModal(true)}
                      className="flex items-center gap-1.5 text-xs"
                    >
                      <FolderPlus size={14} weight="bold" />
                      Add from library
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg bg-amber-50 p-2 text-center text-[11px] font-medium text-amber-800">
                  Photo limit reached. Remove a photo to add another.
                </p>
              )}

              <div className="space-y-3 rounded-xl border border-stone-200 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-stone-800">Product video</h4>
                    <p className="text-[11px] text-stone-500">
                      MP4 or WebM · up to 20 MB · 30 seconds maximum
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                    {formVideoUrl ? '1/1 video' : '0/1 video'}
                  </span>
                </div>

                {formVideoUrl && (
                  <div className="max-w-sm space-y-2">
                    <video
                      src={formVideoUrl}
                      controls
                      preload="metadata"
                      className="aspect-video w-full rounded-lg bg-black"
                    />
                    <button
                      type="button"
                      disabled={Boolean(uploadingMediaStatus)}
                      onClick={() => setFormVideoUrl(null)}
                      className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      Remove video
                    </button>
                  </div>
                )}

                <input
                  type="file"
                  id="gown-video-upload"
                  accept="video/mp4,video/webm"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0]
                    e.currentTarget.value = ''
                    void handleVideoFile(file)
                  }}
                  className="hidden"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={Boolean(uploadingMediaStatus)}
                  onClick={() => document.getElementById('gown-video-upload')?.click()}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <UploadSimple size={14} weight="bold" />
                  {formVideoUrl ? 'Replace video' : 'Upload video'}
                </Button>
              </div>

              {uploadingMediaStatus && (
                <p role="status" className="text-xs font-semibold text-pink-700">
                  {uploadingMediaStatus}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-4 border-t border-stone-100 justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={Boolean(uploadingMediaStatus)}
                onClick={() => {
                  setShowForm(false)
                  setEditingProduct(null)
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={Boolean(uploadingMediaStatus)}
                className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6"
              >
                {uploadingMediaStatus
                  ? 'Uploading media...'
                  : editingProduct
                    ? 'Save Changes'
                    : 'Save Gown / Dress'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {!showForm && (
        <>
          {/* Stats Summary, Search Bar, Filter Button & View Mode Toggle */}
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex flex-col gap-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
              <div className="flex items-center justify-between md:justify-start gap-3 flex-wrap">
                <div className="px-3.5 py-2 bg-pink-50 text-pink-700 rounded-lg font-bold text-xs sm:text-sm">
                  {searchQuery ||
                  filterType !== 'all' ||
                  filterSilhouette !== 'all' ||
                  filterOccasion !== 'all' ||
                  filterLive !== 'all'
                    ? `Showing ${filteredProducts.length} of ${products.length} Gowns`
                    : `Total: ${products.length} Gowns & Dresses`}
                </div>
                {avgRentalStat && (
                  <div className="px-3.5 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg font-bold text-xs sm:text-sm flex items-center gap-1.5">
                    <span>Avg. 3-Day Rental: {formatRp(avgRentalStat.avg)}</span>
                    <span className="text-[10px] font-normal text-emerald-600">
                      ({avgRentalStat.count} pieces)
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-row gap-2.5 items-center w-full md:w-auto flex-1 max-w-xl">
                <div className="relative flex-1">
                  <MagnifyingGlass
                    className="absolute left-3 top-2.5 text-stone-400"
                    size={18}
                  />
                  <Input
                    type="text"
                    placeholder="Search gown title, code, or occasion..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors shrink-0 cursor-pointer ${
                    showFilters ||
                    filterType !== 'all' ||
                    filterSilhouette !== 'all' ||
                    filterOccasion !== 'all' ||
                    filterLive !== 'all'
                      ? 'bg-pink-100 text-pink-700 border border-pink-200'
                      : 'bg-stone-100 text-stone-600 border border-stone-200 hover:bg-stone-200'
                  }`}
                >
                  <Faders size={18} />
                  <span className="hidden sm:inline">Filter</span>
                </button>

                {/* View Mode Toggle Buttons */}
                <div className="flex border border-stone-200 rounded-lg overflow-hidden p-0.5 bg-stone-50 gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 sm:px-3 sm:py-1.5 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white text-pink-600 shadow-2xs border-stone-200'
                        : 'text-stone-500 hover:text-stone-700'
                    }`}
                    title="Grid View"
                  >
                    <SquaresFour
                      size={16}
                      weight={viewMode === 'grid' ? 'fill' : 'regular'}
                    />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 sm:px-3 sm:py-1.5 rounded-md text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white text-pink-600 shadow-2xs border-stone-200'
                        : 'text-stone-500 hover:text-stone-700'
                    }`}
                    title="Table View"
                  >
                    <List size={16} weight={viewMode === 'list' ? 'fill' : 'regular'} />
                    <span className="hidden sm:inline">Table</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Bridal Filter Drawer */}
            {showFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-stone-100 animate-in fade-in duration-150">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    Collection Type
                  </label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as 'all' | ProductType)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-medium bg-stone-50 cursor-pointer"
                  >
                    <option value="all">All Collection Types</option>
                    <option value="wedding_gown">👰 Wedding Gown</option>
                    <option value="party_dress">✨ Party &amp; Evening Dress</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    Silhouette
                  </label>
                  <select
                    value={filterSilhouette}
                    onChange={(e) => setFilterSilhouette(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-medium bg-stone-50 cursor-pointer"
                  >
                    <option value="all">All Silhouettes</option>
                    {silhouetteFilterOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    Occasion
                  </label>
                  <select
                    value={filterOccasion}
                    onChange={(e) => setFilterOccasion(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-medium bg-stone-50 cursor-pointer"
                  >
                    <option value="all">All Occasions</option>
                    {occasionFilterOptions.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                      Website Status
                    </label>
                    {(filterType !== 'all' ||
                      filterSilhouette !== 'all' ||
                      filterOccasion !== 'all' ||
                      filterLive !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterType('all')
                          setFilterSilhouette('all')
                          setFilterOccasion('all')
                          setFilterLive('all')
                        }}
                        className="text-[11px] text-red-600 hover:underline font-semibold cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <select
                    value={filterLive}
                    onChange={(e) =>
                      setFilterLive(e.target.value as 'all' | 'live' | 'offline')
                    }
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-medium bg-stone-50 cursor-pointer"
                  >
                    <option value="all">All Status</option>
                    <option value="live">Live (Published)</option>
                    <option value="offline">Offline (Draft)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* 2-Column Mobile / 4-Column Desktop Product Grid View (Kembang Seladang Mobile Style) */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((gown) => {
                  const coverImage = gown.images?.[0] || PLACEHOLDER_IMAGE
                  const discountPct = calculateDiscountPercent(
                    gown.original_rental_price,
                    gown.rental_price
                  )

                  return (
                    <motion.div
                      key={gown.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                    >
                      <Card className="group relative overflow-hidden flex h-full flex-col rounded-2xl border border-stone-200/90 bg-white shadow-2xs transition-all duration-300 hover:shadow-md hover:border-pink-300">
                        {/* Thumbnail Image (Square on Mobile for Compact 2-Column Scroll, 4:5 on Desktop) */}
                        <div
                          className="aspect-square sm:aspect-[4/5] bg-stone-100 relative overflow-hidden cursor-pointer border-b border-stone-100 flex items-center justify-center shrink-0"
                          onClick={() => setViewingProduct(gown)}
                        >
                          <img
                            src={coverImage}
                            alt={gown.title}
                            className={`w-full h-full ${
                              gown.images?.[0]
                                ? 'object-cover object-top group-hover:scale-105'
                                : 'object-scale-down p-6 opacity-65'
                            } transition-transform duration-500 ease-out`}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors hidden sm:flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                              <Eye size={14} className="text-pink-600" weight="bold" />
                              <span className="text-xs font-bold text-pink-700">
                                View Details
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Card Body (Matches Kembang Seladang Mobile Layout) */}
                        <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                          <div className="space-y-1.5 sm:space-y-2">
                            {/* Row 1: SKU Code + Live Status + Optional Badge */}
                            <div className="flex items-center gap-1 flex-wrap">
                              <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 bg-stone-100 text-stone-700 rounded font-mono">
                                {gown.code}
                              </span>
                              {gown.is_live === false ? (
                                <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 bg-stone-100 text-stone-400 border border-stone-200 rounded">
                                  Offline
                                </span>
                              ) : (
                                <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                                  Live
                                </span>
                              )}
                              {gown.badge_label && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200/80 rounded-full truncate max-w-full">
                                  ★ {gown.badge_label}
                                </span>
                              )}
                            </div>

                            {/* Row 2: Discount Pill + Strikethrough + Main Rental Price */}
                            <div className="pt-0.5">
                              {discountPct > 0 && gown.original_rental_price && (
                                <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                  <span className="bg-[#ffd124] text-[#ee4d2d] text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.2 rounded">
                                    -{discountPct}%
                                  </span>
                                  <span className="text-[10px] sm:text-[11px] text-stone-400 line-through truncate">
                                    {formatRp(gown.original_rental_price)}
                                  </span>
                                </div>
                              )}
                              <div className="text-sm sm:text-base font-black text-pink-700 leading-tight truncate">
                                {formatRp(gown.rental_price)}
                              </div>
                            </div>

                            {/* Row 3: Gown Title + Rented Counter */}
                            <div className="flex items-baseline justify-between gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewingProduct(gown)}
                                className="text-left font-sans text-xs sm:text-sm font-extrabold text-stone-900 leading-snug group-hover:text-pink-700 transition-colors line-clamp-2 cursor-pointer"
                              >
                                {gown.title}
                              </button>
                              {gown.rented_count > 0 && (
                                <span className="text-[9px] sm:text-[10px] text-stone-400 font-medium shrink-0">
                                  {gown.rented_count}x rented
                                </span>
                              )}
                            </div>

                            {/* Row 4: Bridal Spec Pills (Silhouette, Color Swatch, Occasion) */}
                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                              {gown.silhouette && (
                                <span className="inline-block bg-stone-100 text-stone-700 text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded">
                                  {gown.silhouette}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded max-w-full truncate">
                                <span
                                  className="w-2 h-2 rounded-full border border-stone-300 shrink-0"
                                  style={{ backgroundColor: gown.color_hex }}
                                />
                                <span className="truncate">{gown.color_name.split('&')[0].trim()}</span>
                              </span>
                              {gown.occasion && (
                                <span className="inline-block bg-pink-50 text-pink-700 border border-pink-100 text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded truncate max-w-full">
                                  ✨ {gown.occasion}
                                </span>
                              )}
                            </div>

                            {/* Row 5: Short Description */}
                            {gown.description && (
                              <p className="text-[10px] sm:text-[11px] text-stone-500 line-clamp-1">
                                {gown.description}
                              </p>
                            )}
                          </div>

                          {/* Row 6: Thumb-Friendly Bottom Action Bar (Eye, Edit, Delete) */}
                          <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-stone-100">
                            <button
                              type="button"
                              title="View Details"
                              className="h-8 flex items-center justify-center text-stone-600 hover:text-pink-700 hover:bg-pink-50 hover:border-pink-200 rounded-lg transition-colors border border-stone-200 cursor-pointer"
                              onClick={() => setViewingProduct(gown)}
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              title="Edit Gown"
                              className="h-8 flex items-center justify-center text-stone-600 hover:text-pink-700 hover:bg-pink-50 hover:border-pink-200 rounded-lg transition-colors border border-stone-200 cursor-pointer"
                              onClick={() => openEditForm(gown)}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              title="Delete Gown"
                              className="h-8 flex items-center justify-center text-stone-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-lg transition-colors border border-stone-200 cursor-pointer"
                              onClick={() => handleDeleteProduct(gown)}
                            >
                              <Trash size={15} />
                            </button>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Floating Quick-Add Button (+) on Mobile (Matches Kembang Seladang) */}
          <button
            type="button"
            onClick={openCreateForm}
            aria-label="Add New Gown or Dress"
            className="md:hidden fixed bottom-20 right-4 z-30 w-13 h-13 rounded-full bg-pink-600 hover:bg-pink-700 text-white shadow-lg shadow-pink-600/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          >
            <Plus size={24} weight="bold" />
          </button>

          {/* Table View */}
          {viewMode === 'list' && filteredProducts.length > 0 && (
            <Card className="overflow-hidden border border-stone-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-stone-600">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold text-stone-500 uppercase tracking-wider">
                      <th className="py-3 px-4 w-20">Photo</th>
                      <th className="py-3 px-4 w-28">Code</th>
                      <th className="py-3 px-4">Gown / Dress Name</th>
                      <th className="py-3 px-4">Bridal Specifications</th>
                      <th className="py-3 px-4 w-36">3-Day Rental</th>
                      <th className="py-3 px-4 w-32">Security Deposit</th>
                      <th className="py-3 px-4 text-right w-32">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-sm">
                    {filteredProducts.map((gown) => (
                      <tr
                        key={gown.id}
                        className="hover:bg-stone-50/60 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div
                            onClick={() => setViewingProduct(gown)}
                            className="relative group cursor-pointer w-12 h-14 rounded-lg overflow-hidden bg-stone-50 border border-stone-200 flex items-center justify-center shrink-0"
                          >
                            <img
                              src={gown.images?.[0] || PLACEHOLDER_IMAGE}
                              alt={gown.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-stone-100 text-stone-700 rounded-sm w-max">
                              {gown.code}
                            </span>
                            {gown.is_live === false ? (
                              <span className="text-[8px] font-bold px-1.5 py-0.5 bg-stone-100 text-stone-400 border border-stone-200 rounded-sm w-max">
                                Offline
                              </span>
                            ) : (
                              <span className="text-[8px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-sm w-max">
                                Live
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => setViewingProduct(gown)}
                            className="text-left font-bold text-stone-900 text-sm hover:text-pink-700 hover:underline transition-colors cursor-pointer"
                          >
                            {gown.title}
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            <span className="text-[10px] font-semibold px-2 py-0.5 bg-pink-50 text-pink-700 rounded-sm">
                              {gown.product_type === 'wedding_gown'
                                ? 'Wedding Gown'
                                : 'Party Dress'}
                            </span>
                            {gown.silhouette && (
                              <span className="text-[10px] font-medium px-2 py-0.5 bg-stone-100 text-stone-700 rounded-sm">
                                {gown.silhouette}
                              </span>
                            )}
                            {gown.occasion && (
                              <span className="text-[10px] font-medium px-2 py-0.5 bg-stone-100 text-stone-700 rounded-sm">
                                {gown.occasion}
                              </span>
                            )}
                            <span className="text-[10px] font-medium px-2 py-0.5 bg-stone-100 text-stone-700 rounded-sm">
                              Sizes: {gown.sizes_available.join(', ')}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-bold text-pink-700 text-xs">
                          {formatRp(gown.rental_price)}
                        </td>
                        <td className="py-3 px-4 text-xs text-emerald-700 font-semibold">
                          {formatRp(gown.security_deposit)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              title="View details"
                              className="p-1.5 text-stone-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors border border-stone-200/60 cursor-pointer"
                              onClick={() => setViewingProduct(gown)}
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              title="Edit gown"
                              className="p-1.5 text-stone-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors border border-stone-200/60 cursor-pointer"
                              onClick={() => openEditForm(gown)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              title="Delete gown"
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors border border-stone-200/60 cursor-pointer"
                              onClick={() => handleDeleteProduct(gown)}
                            >
                              <Trash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {filteredProducts.length === 0 && (
            <Card className="p-16 text-center border-stone-200 bg-white">
              <Dress
                size={64}
                className="text-stone-300 mx-auto mb-4 opacity-70"
                weight="light"
              />
              <h3 className="font-bold text-stone-700 text-lg">No Gowns Found</h3>
              <p className="text-stone-400 text-xs mt-1 max-w-sm mx-auto">
                {searchQuery
                  ? 'No wedding gowns or party dresses match your search filter.'
                  : 'Add your first wedding gown or party dress to start building your catalog.'}
              </p>
            </Card>
          )}
        </>
      )}

      {/* Image Library Modal */}
      <Dialog open={showLibraryModal} onOpenChange={setShowLibraryModal}>
        <DialogContent className="sm:max-w-[600px] p-6 bg-white">
          <DialogHeader className="border-b border-stone-100 pb-3">
            <DialogTitle className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Files size={20} className="text-pink-500" />
              Choose from Bridal Lookbook Library
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-400 mt-1">
              Reuse a photograph already uploaded to your bridal collection.
            </DialogDescription>
          </DialogHeader>

          {(() => {
            const libraryImages = Array.from(
              new Set(products.flatMap((p) => p.images || []).filter(Boolean))
            )

            if (libraryImages.length === 0) {
              return (
                <div className="py-12 text-center">
                  <Files size={40} className="text-stone-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-stone-500">
                    No photos in library yet
                  </p>
                </div>
              )
            }

            return (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[350px] overflow-y-auto pr-1 mt-4">
                {libraryImages.map((img, idx) => {
                  const ownerProduct = products.find((p) => p.images?.includes(img))
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        addImageFromLibrary(img)
                      }}
                      className="group relative aspect-square rounded-lg overflow-hidden border border-stone-200 bg-stone-50 hover:border-pink-500 transition-all cursor-pointer"
                    >
                      <img
                        src={img}
                        alt={ownerProduct?.title || 'Library'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-1.5">
                        <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded-sm line-clamp-1 w-full text-left truncate opacity-0 group-hover:opacity-100 transition-opacity">
                          {ownerProduct?.title || 'Gown'}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )
          })()}

          <div className="flex justify-end pt-4 border-t border-stone-100 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowLibraryModal(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

