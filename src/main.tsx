import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './ui/App'
import ChoCaoLab from './lab/ChoCaoLab'
import PairLab from './lab/PairLab'
import ArtLab from './lab/ArtLab'
import './styles/base.css'
import { loadFonts } from './ui/fonts'
import { registerSW } from './ui/device'

void loadFonts()
registerSW()

// ?lab: phòng vẽ Chó Cỏ & Cáo · ?pairs: 6 cặp loài đã cân nhắc
const q = new URLSearchParams(location.search)
const Root = import.meta.env.DEV && q.has('art') ? ArtLab : q.has('pairs') ? PairLab : q.has('lab') ? ChoCaoLab : App

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
