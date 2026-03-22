'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, Loader2, Image as ImageIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AvatarUpload({ userId, currentAvatarUrl }) {
  const [uploading, setUploading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(currentAvatarUrl)
  const supabase = createClient()
  const router = useRouter()

  async function uploadAvatar(event) {
    try {
      setUploading(true)

      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.')
      }

      const file = event.target.files[0]
      const fileExt = file.name.split('.').pop()
      const filePath = `${userId}-${Math.random()}.${fileExt}`

      // Upload to 'avatars' bucket
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file)

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      // Update user's profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', userId)

      if (updateError) {
        throw updateError
      }

      setAvatarUrl(publicUrl)
      router.refresh()
    } catch (error) {
      alert(error.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="neo-card p-6 max-w-md w-full">
      <h2 className="text-xl font-black mb-4 flex items-center gap-2" style={{ color: 'var(--brutal-text)' }}>
        <ImageIcon size={20} /> PROFILE AVATAR
      </h2>
      <div className="flex flex-col items-center gap-6">
        {/* Avatar Preview */}
        <div 
          className="w-32 h-32 rounded-full flex items-center justify-center overflow-hidden"
          style={{ 
            background: 'var(--brutal-dark)', 
            border: '3px solid var(--brutal-border)',
            boxShadow: '4px 4px 0px 0px var(--brutal-shadow)'
          }}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="font-mono text-4xl" style={{ color: 'var(--brutal-muted)' }}>?</span>
          )}
        </div>

        {/* Upload Button */}
        <div className="w-full">
          <input
            type="file"
            id="avatar-upload"
            accept="image/*"
            onChange={uploadAvatar}
            disabled={uploading}
            className="hidden"
          />
          <label 
            htmlFor="avatar-upload"
            className="neo-btn flex items-center justify-center gap-2 w-full py-3"
            style={{ 
              background: 'var(--brutal-green)', 
              color: 'var(--brutal-btn-text)',
              opacity: uploading ? 0.7 : 1,
              cursor: uploading ? 'not-allowed' : 'pointer'
            }}
          >
            {uploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
            {uploading ? 'UPLOADING...' : 'UPLOAD NEW IMAGE'}
          </label>
        </div>
      </div>
    </div>
  )
}
