export type ProductType = 'wedding_gown' | 'party_dress'

export type SilhouetteType = string
export type OccasionType = string

export type SizeOption = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'Custom'

export interface BridalProduct {
  id: string
  code: string
  title: string
  slug: string
  product_type: ProductType
  silhouette: SilhouetteType
  occasion: OccasionType
  show_silhouette?: boolean
  show_occasion?: boolean
  color_name: string
  color_hex: string
  rental_price: number
  original_rental_price?: number | null
  security_deposit: number
  is_rental_available: boolean
  badge_label?: string
  images: string[]
  video_url?: string | null
  description: string
  rating: number
  reviews_count: number
  rented_count: number
  sizes_available: string[]
  is_live: boolean
  store_code: string
  pickup_sla: string
  in_stock: boolean
  created_at: string
}

export type BridalProductInput = Omit<BridalProduct, 'id' | 'created_at'>

