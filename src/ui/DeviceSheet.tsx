import { useEffect, useState } from 'react'
import { Download, Share, SquarePlus, X } from 'lucide-react'
import { installMode, isPhone, isStandalone, loadDevice, onInstallChange, promptInstall, saveDevice, type DevicePrefs, type Quality } from './device'

/* Cài đặt máy: cài ra màn hình chính, xoay ngang, độ nét, rung, đo khung hình. */

const QUALITY: { id: Quality; name: string; hint: string }[] = [
  { id: 'auto', name: 'Tự động', hint: 'Đẹp nhất có thể, máy giật thì tự hạ' },
  { id: 'high', name: 'Đẹp', hint: 'Luôn nét nhất, tốn pin hơn' },
  { id: 'saver', name: 'Tiết kiệm pin', hint: '30 khung/giây, ít nóng máy' },
]

export function useInstallMode() {
  const [mode, setMode] = useState(installMode)
  useEffect(() => onInstallChange(() => setMode(installMode())), [])
  return mode
}

/** hướng dẫn cài trên iPhone/iPad: Safari không có nút cài, phải qua Chia sẻ */
export function IosSteps() {
  return (
    <ol className="ios-steps">
      <li>
        Mở game bằng <b>Safari</b>, bấm nút <b>Chia sẻ</b> <Share size={15} /> ở thanh dưới.
      </li>
      <li>
        Kéo xuống chọn <b>Thêm vào MH chính</b> <SquarePlus size={15} />.
      </li>
      <li>
        Bấm <b>Thêm</b>. Từ giờ mở FoxxDogg ngay trên màn hình chính, toàn màn hình như app.
      </li>
    </ol>
  )
}

export function DeviceSheet({ onClose }: { onClose: () => void }) {
  const [d, setD] = useState<DevicePrefs>(loadDevice)
  const set = (patch: Partial<DevicePrefs>) => {
    const next = { ...d, ...patch }
    setD(next)
    saveDevice(next)
  }
  const mode = useInstallMode()
  const [iosHelp, setIosHelp] = useState(false)
  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheet__card" onClick={(e) => e.stopPropagation()}>
        <header className="sheet__head">
          <div>
            <h2>Máy & màn hình</h2>
            <p>Lưu riêng trên máy này</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </header>
        <div className="sheet__body">
          <section>
            <h3>Cài như app</h3>
            {isStandalone() ? (
              <p className="dev-note">Đang chạy như app trên màn hình chính. Mất mạng vẫn chơi với máy được.</p>
            ) : (
              <>
                <p className="dev-note">Cài ra màn hình chính để mở toàn màn hình, không thanh địa chỉ. Tải một lần là mất mạng vẫn chơi với máy được.</p>
                {mode === 'prompt' && (
                  <button className="btn btn--primary" onClick={() => void promptInstall()}>
                    <Download size={18} /> Cài vào máy
                  </button>
                )}
                {mode === 'ios' &&
                  (iosHelp ? (
                    <IosSteps />
                  ) : (
                    <button className="btn btn--primary" onClick={() => setIosHelp(true)}>
                      <SquarePlus size={18} /> Cách thêm vào màn hình chính
                    </button>
                  ))}
                {mode === null && <p className="dev-note">Trình duyệt này chưa cho cài. Trên Android dùng Chrome, trên iPhone dùng Safari.</p>}
              </>
            )}
          </section>
          <section>
            <h3>Độ nét</h3>
            <div className="seg">
              {QUALITY.map((q) => (
                <button key={q.id} className={d.quality === q.id ? 'is-on' : ''} onClick={() => set({ quality: q.id })}>
                  {q.name}
                </button>
              ))}
            </div>
            <p className="dev-note">{QUALITY.find((q) => q.id === d.quality)!.hint}</p>
          </section>
          <section>
            <h3>Khi chơi</h3>
            <label className="toggle">
              <span>
                Xoay ngang trên điện thoại
                <small>{isPhone ? 'Vào ván là bật toàn màn hình và khoá ngang (iPhone thì nhắc xoay máy)' : 'Chỉ có tác dụng trên điện thoại'}</small>
              </span>
              <input type="checkbox" checked={d.orient === 'land'} onChange={(e) => set({ orient: e.target.checked ? 'land' : 'free' })} />
              <i aria-hidden />
            </label>
            <label className="toggle">
              <span>
                Rung máy
                <small>Khi bị cắn, có họp, có người hú</small>
              </span>
              <input type="checkbox" checked={d.vibrate} onChange={(e) => set({ vibrate: e.target.checked })} />
              <i aria-hidden />
            </label>
            <label className="toggle">
              <span>
                Hiện số khung hình
                <small>Để xem máy chạy có mượt không</small>
              </span>
              <input type="checkbox" checked={d.fps} onChange={(e) => set({ fps: e.target.checked })} />
              <i aria-hidden />
            </label>
          </section>
        </div>
      </div>
    </div>
  )
}
