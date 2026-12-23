export const MAX_PRODUCT_IMAGES = 8
export const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024
export const MAX_PRODUCT_VIDEO_SIZE = 20 * 1024 * 1024
export const MAX_PRODUCT_VIDEO_DURATION_SECONDS = 30

export function validateProductImage(file: Pick<File, 'type' | 'size'>): string | null {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image.'
  }
  if (file.size > MAX_PRODUCT_IMAGE_SIZE) {
    return 'Image is too large. Maximum size is 5MB.'
  }
  return null
}

export function validateProductVideo(file: Pick<File, 'type' | 'size'>): string | null {
  if (!['video/mp4', 'video/webm'].includes(file.type)) {
    return 'Please upload an MP4 or WebM video.'
  }
  if (file.size > MAX_PRODUCT_VIDEO_SIZE) {
    return 'Video is too large. Maximum size is 20MB.'
  }
  return null
}

export function validateProductVideoDuration(duration: number): string | null {
  if (
    !Number.isFinite(duration) ||
    duration <= 0 ||
    duration > MAX_PRODUCT_VIDEO_DURATION_SECONDS
  ) {
    return 'Video must be 30 seconds or shorter.'
  }
  return null
}

export function moveProductImage(
  images: string[],
  fromIndex: number,
  toIndex: number
): string[] {
  if (
    fromIndex < 0 ||
    fromIndex >= images.length ||
    toIndex < 0 ||
    toIndex >= images.length ||
    fromIndex === toIndex
  ) {
    return images
  }

  const reordered = [...images]
  const [image] = reordered.splice(fromIndex, 1)
  reordered.splice(toIndex, 0, image)
  return reordered
}
