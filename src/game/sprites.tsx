import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ChoCo, type Coat } from '../art/ChoCo'
import { Cao } from '../art/Cao'
import type { Game, Outfit } from './types'

/* Biến hình SVG thành ảnh bitmap một lần, để canvas vẽ nhanh mỗi khung hình. */

const VW = 200
const VH = 220
const RES = 1.5 // độ nét so với khung 200×220

export interface Sprites {
  dog: HTMLCanvasElement[]
  fox: HTMLCanvasElement
  /** ảnh nhỏ dạng data URL cho giao diện (họp, kết thúc) */
  dogUrl: string[]
  foxUrl: string
}

async function toCanvas(el: ReactElement): Promise<HTMLCanvasElement> {
  const w = Math.round(VW * RES)
  const h = Math.round(VH * RES)
  const markup = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${VW} ${VH}`} width={w} height={h}>
      {el}
    </svg>,
  )
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup)
  await img.decode()
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  c.getContext('2d')!.drawImage(img, 0, 0, w, h)
  return c
}

const cache = new Map<string, Promise<HTMLCanvasElement>>()
function coatKey(c: Coat, o: Outfit) {
  return `${c.id}-${c.collar}-${o.head ?? ''}-${o.face ?? ''}-${o.neck ?? ''}-${o.body ?? ''}`
}

function dogCanvas(coat: Coat, outfit: Outfit) {
  const k = coatKey(coat, outfit)
  if (!cache.has(k)) cache.set(k, toCanvas(<ChoCo coat={coat} shadow={false} outfit={outfit} />))
  return cache.get(k)!
}

let foxP: Promise<HTMLCanvasElement> | null = null

export async function buildSprites(g: Game): Promise<Sprites> {
  foxP ??= toCanvas(<Cao shadow={false} />)
  const [fox, ...dog] = await Promise.all([foxP, ...g.players.map((p) => dogCanvas(p.coat, p.outfit))])
  return {
    dog,
    fox,
    dogUrl: dog.map((c) => c.toDataURL()),
    foxUrl: fox.toDataURL(),
  }
}

/** Kích thước vẽ trong thế giới game */
export const SPR_W = 80
export const SPR_H = (SPR_W * VH) / VW
/** chân nhân vật nằm ở y=206 trong khung 220 */
export const SPR_FOOT = (206 / VH) * SPR_H
