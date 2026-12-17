// dist-pc/index.html → pc/OgrenmeAsistani.html
import { copyFileSync, mkdirSync } from 'node:fs'

mkdirSync('pc', { recursive: true })
copyFileSync('dist-pc/index.html', 'pc/OgrenmeAsistani.html')
console.log('PC sürümü hazır: pc/OgrenmeAsistani.html')
