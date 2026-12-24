import { useCallback, useState } from 'react'
import { createGame } from '../game/sim'
import { MAP } from '../game/map'
import { createTutorial } from '../game/tutorial'
import { buildSprites, type Sprites } from '../game/sprites'
import { buildProps, renderHouse, type PropSprite } from '../game/houseArt'
import type { Game, Settings } from '../game/types'
import { ROLES } from '../game/roles'
import { newlyUnlocked, type Stats } from '../game/outfits'
import { Home, Setup } from './Home'
import { Play } from './Play'
import { loadProfile, loadSettings, saveProfile, saveSettings, type Profile } from './store'
import { enterPlayMode } from './device'
import { loadFonts } from './fonts'
import './ui.css'

type Screen = { k: 'home' } | { k: 'setup' } | { k: 'loading' } | { k: 'game'; game: Game; spr: Sprites; id: number }

let worldCanvas: HTMLCanvasElement | null = null
let propSprites: PropSprite[] = []
/** nền + đồ đạc vẽ sẵn, giữ lại theo từng bản đồ */
const worldCache = new Map<string, { world: HTMLCanvasElement; props: PropSprite[] }>()
async function getWorld() {
  await loadFonts()
  await document.fonts.ready
  let w = worldCache.get(MAP.id)
  if (!w) {
    w = { world: renderHouse(), props: buildProps() }
    worldCache.set(MAP.id, w)
  }
  worldCanvas = w.world
  propSprites = w.props
  return worldCanvas
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ k: 'home' })
  const [profile, setProfile] = useState<Profile>(loadProfile)
  const [settings, setSettings] = useState<Settings>(loadSettings)

  const updateProfile = (p: Profile) => {
    setProfile(p)
    saveProfile(p)
  }
  const updateSettings = (s: Settings) => {
    setSettings(s)
    saveSettings(s)
  }

  const start = useCallback(async () => {
    // phải gọi ngay lúc bấm: điện thoại mới cho toàn màn hình + xoay ngang
    enterPlayMode()
    setScreen({ k: 'loading' })
    const name = profile.name.trim() || 'Bạn'
    const game = createGame(settings, { name, coatIdx: profile.coatIdx, outfit: profile.outfit })
    const [spr] = await Promise.all([buildSprites(game), getWorld()])
    setScreen({ k: 'game', game, spr, id: Date.now() })
  }, [profile, settings])

  const tutorial = useCallback(async () => {
    enterPlayMode()
    setScreen({ k: 'loading' })
    const game = createTutorial(profile.name.trim() || 'Bạn', profile.coatIdx, profile.outfit)
    const [spr] = await Promise.all([buildSprites(game), getWorld()])
    setScreen({ k: 'game', game, spr, id: Date.now() })
  }, [profile])

  /** cộng thành tích sau mỗi ván, trả về đồ mới mở khoá */
  const finish = useCallback(
    (g: Game) => {
      const me = g.players[g.meId]
      const team = ROLES[me.role].team
      const won = !!g.win && g.win.winners.includes(me.id)
      const a = profile.stats
      const b: Stats = {
        ...a,
        games: a.games + 1,
        wins: a.wins + (won ? 1 : 0),
        foxWins: a.foxWins + (won && team === 'cao' ? 1 : 0),
        leWins: a.leWins + (won && team === 'le' ? 1 : 0),
        tasks: a.tasks + (ROLES[me.role].realTasks ? me.tasks.filter((t) => t.done).length : 0),
        reports: a.reports + g.mine.reports,
        goodVotes: a.goodVotes + g.mine.goodVotes,
        survived: a.survived + (me.alive ? 1 : 0),
        schoolGames: a.schoolGames + (g.mapId === 'truong' ? 1 : 0),
        tutorialDone: a.tutorialDone + (g.tutorial && won ? 1 : 0),
      }
      updateProfile({ ...profile, stats: b })
      return newlyUnlocked(a, b)
    },
    [profile],
  )

  if (screen.k === 'game')
    return <Play key={screen.id} game={screen.game} spr={screen.spr} world={worldCanvas!} props={propSprites} onAgain={start} onHome={() => setScreen({ k: 'home' })} onFinish={finish} />

  return (
    <>
      <Home profile={profile} onProfile={updateProfile} onSetup={() => setScreen({ k: 'setup' })} onTutorial={tutorial} />
      {screen.k === 'setup' && <Setup settings={settings} onChange={updateSettings} onBack={() => setScreen({ k: 'home' })} onStart={start} />}
      {screen.k === 'loading' && (
        <div className="loading">
          <div className="loading__dot" />
          Đang dọn nhà…
        </div>
      )}
    </>
  )
}
