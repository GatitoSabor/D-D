import {
  Application,
  Container,
  Circle,
  Graphics,
  Sprite,
  Text,
  Texture,
} from 'pixi.js'
import { useEffect, useRef } from 'react'
import type { Token } from '../table/models'

const DEFAULT_BOARD = { width: 2400, height: 1600 }
const MIN_SCALE = 0.2
const MAX_SCALE = 3
type Props = {
  gridSize: number
  mapUrl: string | null
  resetCount: number
  showGrid: boolean
  tokens: Token[]
  selectedTokenId: string | null
  onSelectToken: (id: string) => void
  onMoveToken: (id: string, x: number, y: number) => void
}
type Scene = {
  app: Application
  world: Container
  map: Container
  grid: Graphics
  tokens: Container
  width: number
  height: number
}
function drawTokens(
  scene: Scene,
  tokens: Token[],
  selectedId: string | null,
  onSelect: (id: string) => void,
  onMove: (id: string, x: number, y: number) => void,
) {
  scene.tokens
    .removeChildren()
    .forEach((child) => child.destroy({ children: true }))
  for (const token of tokens) {
    const item = new Container()
    const disc = new Graphics()
      .circle(0, 0, token.size / 2)
      .fill({ color: token.color })
      .stroke({ color: 0xf8fafc, width: 3 })
    item.addChild(disc)
    if (token.id === selectedId)
      item.addChild(
        new Graphics()
          .circle(0, 0, token.size / 2 + 8)
          .stroke({ color: 0x818cf8, width: 5 }),
      )
    if (token.marked)
      item.addChild(
        new Graphics()
          .circle(0, 0, token.size / 2 + 14)
          .stroke({ color: 0xef4444, width: 5 }),
      )
    const radius = token.size / 2
    const x = Math.min(Math.max(radius, token.x), scene.width - radius)
    const y = Math.min(Math.max(radius, token.y), scene.height - radius)
    item.position.set(x, y)
    item.eventMode = 'static'
    item.cursor = 'grab'
    item.hitArea = new Circle(0, 0, token.size / 2 + 10)
    let drag: { id: number; dx: number; dy: number } | null = null
    item.on('pointerdown', (event) => {
      if (event.button !== 0 || drag) return
      const point = event.getLocalPosition(scene.tokens)
      drag = { id: event.pointerId, dx: point.x - item.x, dy: point.y - item.y }
      item.cursor = 'grabbing'
      onSelect(token.id)
    })
    item.on('globalpointermove', (event) => {
      if (!drag || drag.id !== event.pointerId) return
      const point = event.getLocalPosition(scene.tokens)
      item.position.set(point.x - drag.dx, point.y - drag.dy)
    })
    const release = (event: { pointerId: number }) => {
      if (!drag || drag.id !== event.pointerId) return
      drag = null
      item.cursor = 'grab'
      onMove(token.id, item.x, item.y)
    }
    item.on('pointerup', release).on('pointerupoutside', release)
    scene.tokens.addChild(item)
  }
}
function drawGrid(scene: Scene, gridSize: number, show: boolean) {
  scene.grid.clear()
  if (!show) return
  for (let x = 0; x <= scene.width; x += gridSize)
    scene.grid.moveTo(x, 0).lineTo(x, scene.height)
  for (let y = 0; y <= scene.height; y += gridSize)
    scene.grid.moveTo(0, y).lineTo(scene.width, y)
  scene.grid.stroke({ color: 0xe2e8f0, alpha: 0.38, width: 1 })
}
function fit(scene: Scene) {
  const scale = Math.max(
    MIN_SCALE,
    Math.min(
      (scene.app.screen.width - 64) / scene.width,
      (scene.app.screen.height - 64) / scene.height,
      1,
    ),
  )
  scene.world.scale.set(scale)
  scene.world.position.set(
    (scene.app.screen.width - scene.width * scale) / 2,
    (scene.app.screen.height - scene.height * scale) / 2,
  )
}
function setMap(scene: Scene, texture: Texture | null) {
  scene.map.removeChildren().forEach((child) => child.destroy())
  if (texture) {
    scene.map.addChild(new Sprite(texture))
    scene.width = texture.width
    scene.height = texture.height
  } else {
    scene.map.addChild(
      new Graphics()
        .rect(0, 0, DEFAULT_BOARD.width, DEFAULT_BOARD.height)
        .fill({ color: 0x1f3a33 }),
    )
    scene.width = DEFAULT_BOARD.width
    scene.height = DEFAULT_BOARD.height
  }
}
async function loadLocalTexture(url: string): Promise<Texture> {
  const image = new Image()
  image.src = url
  await image.decode()
  return Texture.from(image)
}
export function LocalBoard({
  gridSize,
  mapUrl,
  resetCount,
  showGrid,
  tokens,
  selectedTokenId,
  onSelectToken,
  onMoveToken,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<Scene | null>(null)
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let initialized = false
    const boardHost = host
    const app = new Application()
    const cleanups: (() => void)[] = []
    async function start() {
      await app.init({
        antialias: true,
        background: '#020617',
        resizeTo: boardHost,
      })
      initialized = true
      if (disposed) {
        app.destroy({ removeView: true })
        return
      }
      boardHost.appendChild(app.canvas)
      app.canvas.setAttribute('aria-label', 'Tablero 2D local')
      app.canvas.tabIndex = 0
      const world = new Container()
      const map = new Container({ isRenderGroup: true })
      const grid = new Graphics()
      const tokensLayer = new Container()
      const effects = new Container()
      const hud = new Container()
      const label = new Text({
        text: 'Mapa · Cuadrícula · Fichas · Efectos',
        style: { fill: 0xcbd5e1, fontFamily: 'system-ui', fontSize: 13 },
      })
      label.position.set(16, 14)
      hud.addChild(label)
      world.addChild(map, grid, tokensLayer, effects)
      app.stage.addChild(world, hud)
      const scene: Scene = {
        app,
        world,
        map,
        grid,
        tokens: tokensLayer,
        ...DEFAULT_BOARD,
      }
      sceneRef.current = scene
      setMap(scene, null)
      drawGrid(scene, 100, true)
      fit(scene)
      drawTokens(scene, tokens, selectedTokenId, onSelectToken, onMoveToken)
      if (mapUrl) {
        const texture = await loadLocalTexture(mapUrl)
        if (!disposed) {
          setMap(scene, texture)
          drawGrid(scene, gridSize, showGrid)
          drawTokens(scene, tokens, selectedTokenId, onSelectToken, onMoveToken)
          fit(scene)
        }
      }
      let pan: { id: number; x: number; y: number } | null = null
      const point = (event: PointerEvent) => {
        const rect = app.canvas.getBoundingClientRect()
        return { x: event.clientX - rect.left, y: event.clientY - rect.top }
      }
      const down = (event: PointerEvent) => {
        if (pan || event.button !== 2) return
        pan = { id: event.pointerId, ...point(event) }
        app.canvas.setPointerCapture(event.pointerId)
        app.canvas.style.cursor = 'grabbing'
      }
      const move = (event: PointerEvent) => {
        if (!pan || pan.id !== event.pointerId) return
        const position = point(event)
        world.position.x += position.x - pan.x
        world.position.y += position.y - pan.y
        pan = { ...pan, ...position }
      }
      const up = (event: PointerEvent) => {
        if (!pan || pan.id !== event.pointerId) return
        pan = null
        app.canvas.style.cursor = 'grab'
      }
      const wheel = (event: WheelEvent) => {
        event.preventDefault()
        const position = point(event as unknown as PointerEvent)
        const oldScale = world.scale.x
        const next = Math.min(
          MAX_SCALE,
          Math.max(MIN_SCALE, oldScale * (event.deltaY < 0 ? 1.12 : 0.88)),
        )
        const ratio = next / oldScale
        world.position.set(
          position.x - (position.x - world.position.x) * ratio,
          position.y - (position.y - world.position.y) * ratio,
        )
        world.scale.set(next)
      }
      app.canvas.style.cursor = 'grab'
      app.canvas.addEventListener('pointerdown', down)
      app.canvas.addEventListener('pointermove', move)
      app.canvas.addEventListener('pointerup', up)
      app.canvas.addEventListener('pointercancel', up)
      app.canvas.addEventListener('wheel', wheel, { passive: false })
      app.canvas.addEventListener('contextmenu', (event) =>
        event.preventDefault(),
      )
      cleanups.push(
        () => app.canvas.removeEventListener('pointerdown', down),
        () => app.canvas.removeEventListener('pointermove', move),
        () => app.canvas.removeEventListener('pointerup', up),
        () => app.canvas.removeEventListener('pointercancel', up),
        () => app.canvas.removeEventListener('wheel', wheel),
      )
    }
    void start()
    return () => {
      disposed = true
      cleanups.forEach((cleanup) => cleanup())
      sceneRef.current = null
      if (initialized) app.destroy({ removeView: true })
    }
  }, [])
  useEffect(() => {
    const scene = sceneRef.current
    if (scene)
      drawTokens(scene, tokens, selectedTokenId, onSelectToken, onMoveToken)
  }, [tokens, selectedTokenId, onSelectToken, onMoveToken])
  useEffect(() => {
    const scene = sceneRef.current
    if (scene) drawGrid(scene, gridSize, showGrid)
  }, [gridSize, showGrid])
  useEffect(() => {
    const scene = sceneRef.current
    if (scene) fit(scene)
  }, [resetCount])
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const activeScene = scene
    let cancelled = false
    async function load() {
      const texture = mapUrl ? await loadLocalTexture(mapUrl) : null
      if (cancelled || !sceneRef.current) return
      setMap(activeScene, texture)
      drawGrid(activeScene, gridSize, showGrid)
      drawTokens(
        activeScene,
        tokens,
        selectedTokenId,
        onSelectToken,
        onMoveToken,
      )
      fit(activeScene)
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [gridSize, mapUrl, showGrid])
  return <div className="pixi-host" ref={hostRef} />
}
