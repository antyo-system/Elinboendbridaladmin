import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_PRODUCT_IMAGE_SIZE,
  MAX_PRODUCT_VIDEO_SIZE,
  moveProductImage,
  validateProductImage,
  validateProductVideo,
  validateProductVideoDuration,
} from './productMedia.ts'

describe('product media utilities', () => {
  it('validates supported image types and the 5MB image limit', () => {
    assert.equal(validateProductImage({ type: 'image/webp', size: MAX_PRODUCT_IMAGE_SIZE }), null)
    assert.match(
      validateProductImage({ type: 'image/gif', size: 100 }) || '',
      /JPG, PNG, or WebP/
    )
    assert.match(
      validateProductImage({ type: 'image/jpeg', size: MAX_PRODUCT_IMAGE_SIZE + 1 }) || '',
      /5MB/
    )
  })

  it('validates supported video types and the 20MB video limit', () => {
    assert.equal(validateProductVideo({ type: 'video/mp4', size: MAX_PRODUCT_VIDEO_SIZE }), null)
    assert.match(
      validateProductVideo({ type: 'video/quicktime', size: 100 }) || '',
      /MP4 or WebM/
    )
    assert.match(
      validateProductVideo({ type: 'video/webm', size: MAX_PRODUCT_VIDEO_SIZE + 1 }) || '',
      /20MB/
    )
  })

  it('rejects videos longer than 30 seconds or with unreadable duration', () => {
    assert.equal(validateProductVideoDuration(30), null)
    assert.match(validateProductVideoDuration(30.1) || '', /30 seconds/)
    assert.match(validateProductVideoDuration(Number.NaN) || '', /30 seconds/)
  })

  it('reorders photos without mutating the existing gallery', () => {
    const images = ['cover.jpg', 'detail.jpg', 'back.jpg']
    assert.deepEqual(moveProductImage(images, 2, 0), ['back.jpg', 'cover.jpg', 'detail.jpg'])
    assert.deepEqual(images, ['cover.jpg', 'detail.jpg', 'back.jpg'])
    assert.equal(moveProductImage(images, 0, 9), images)
  })
})
