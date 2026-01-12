// Utility functions untuk upload ke Cloudinary
// SETUP: Tambahkan environment variables berikut ke .env.local atau Vercel:
// NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
// NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset (atau gunakan signed upload dengan API key)

export async function uploadToCloudinary(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary credentials not configured")
  }

  const formData = new FormData()
  formData.append("file", file)
  formData.append("upload_preset", uploadPreset)
  formData.append("folder", "payment-proofs") // Folder organization di Cloudinary

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || "Cloudinary upload failed")
    }

    const data = await response.json()
    return data.secure_url // Return secure URL dari Cloudinary
  } catch (error) {
    console.error("[v0] Cloudinary upload error:", error)
    throw error
  }
}

// Fungsi untuk delete file dari Cloudinary (optional)
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  // Ini bisa diimplementasi jika perlu, tapi memerlukan backend API
  // karena perlu API key yang aman
  console.log("Delete functionality perlu diimplementasi di backend")
}
