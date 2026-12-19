// Android (Capacitor) uygulaması içinde çalışırken yerel özellikleri kullanmak için yardımcılar.
// Tarayıcıda ve PC sürümünde isNative() false döner; tüm işlevler web yöntemine geri düşer.
import { Capacitor } from '@capacitor/core'

export const isNative = () => Capacitor.isNativePlatform()

/** Metni dosya olarak kaydeder: tarayıcıda indirir, Android'de paylaşım menüsünü açar. */
export async function saveTextFile(name: string, text: string, mime = 'application/json') {
  if (isNative()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const { Share } = await import('@capacitor/share')
    const res = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
    await Share.share({ title: name, files: [res.uri] })
    return
  }
  const blob = new Blob([text], { type: mime })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
