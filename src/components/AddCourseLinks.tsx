import { FileJson, KeyRound, MessageSquareText } from 'lucide-react'
import { Link } from 'react-router-dom'

/** Ders ekleme yolları: sohbetle adım adım, Claude API ile otomatik, JSON dosyası */
export function AddCourseLinks() {
  return (
    <div className="stack">
      <Link to="/sihirbaz" className="list-item dashed">
        <span className="tile-icon"><MessageSquareText size={24} /></span>
        <span className="grow">
          <span className="li-title">Sohbetle ders oluştur</span>
          <span className="li-sub">Claude, ChatGPT, Gemini… ile adım adım. API gerekmez.</span>
        </span>
        <span className="chev">›</span>
      </Link>
      <Link to="/pdf-ders" className="list-item dashed">
        <span className="tile-icon"><KeyRound size={24} /></span>
        <span className="grow">
          <span className="li-title">Claude API ile otomatik</span>
          <span className="li-sub">PDF'i yükleyin, her şey kendiliğinden hazırlansın (ücretli API anahtarı)</span>
        </span>
        <span className="chev">›</span>
      </Link>
      <Link to="/profil#ice-aktar" className="list-item dashed">
        <span className="tile-icon"><FileJson size={24} /></span>
        <span className="grow">
          <span className="li-title">Ders dosyası içe aktar</span>
          <span className="li-sub">Claude Code veya başka bir cihazdan gelen .json dosyası</span>
        </span>
        <span className="chev">›</span>
      </Link>
    </div>
  )
}
