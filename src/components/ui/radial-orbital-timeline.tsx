import { useState, useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, FolderGit2, Link } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Radial orbital timeline (restored from e50cc88^, same orbit, auto-rotation,
 * pulse and click-to-open card). On the home it shows "Sectors I have worked
 * in": each card lists the real projects and design works of that sector,
 * with links, and the nearby sectors.
 */
export interface TimelineItem {
  id: number
  title: string
  /** Short label in the card header (e.g. how many projects). */
  date: string
  content: string
  category: string
  icon: React.ElementType
  relatedIds: number[]
  /** Glow size around the node (0-100). */
  energy: number
  /** Link groups shown in the card (e.g. Projects, Design). */
  groups?: { title: string; items: { label: string; href: string }[] }[]
}

export interface TimelineLabels {
  related: string
  empty: string
}

interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[]
  center?: ReactNode
  labels?: TimelineLabels
}

const DEFAULT_LABELS: TimelineLabels = { related: 'Connected nodes', empty: 'Nothing published yet.' }

export default function RadialOrbitalTimeline({ timelineData, center, labels = DEFAULT_LABELS }: RadialOrbitalTimelineProps) {
  const reduceMotion = useReducedMotion()
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({})
  const [rotationAngle, setRotationAngle] = useState<number>(0)
  const [autoRotate, setAutoRotate] = useState<boolean>(!reduceMotion)
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({})
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null)
  const [radius, setRadius] = useState(190)
  const containerRef = useRef<HTMLDivElement>(null)
  const orbitRef = useRef<HTMLDivElement>(null)

  // Orbit radius follows the available width so the ring fits on phones.
  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setRadius(Math.max(120, Math.min(190, entry.contentRect.width / 2 - 48))))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const resume = () => {
    setExpandedItems({})
    setActiveNodeId(null)
    setPulseEffect({})
    setAutoRotate(!reduceMotion)
  }

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) resume()
  }

  const getRelatedItems = (itemId: number): number[] => timelineData.find(item => item.id === itemId)?.relatedIds ?? []

  const centerViewOnNode = (nodeId: number) => {
    const nodeIndex = timelineData.findIndex(item => item.id === nodeId)
    const targetAngle = (nodeIndex / timelineData.length) * 360
    setRotationAngle(270 - targetAngle)
  }

  const toggleItem = (id: number) => {
    setExpandedItems(prev => {
      const opening = !prev[id]
      if (opening) {
        setActiveNodeId(id)
        setAutoRotate(false)
        const pulses: Record<number, boolean> = {}
        getRelatedItems(id).forEach(relId => (pulses[relId] = true))
        setPulseEffect(pulses)
        centerViewOnNode(id)
      } else {
        setActiveNodeId(null)
        setAutoRotate(!reduceMotion)
        setPulseEffect({})
      }
      return { [id]: opening }
    })
  }

  useEffect(() => {
    if (!autoRotate) return
    const rotationTimer = setInterval(() => {
      setRotationAngle(prev => Number(((prev + 0.3) % 360).toFixed(3)))
    }, 50)
    return () => clearInterval(rotationTimer)
  }, [autoRotate])

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360
    const radian = (angle * Math.PI) / 180
    const x = radius * Math.cos(radian)
    const y = radius * Math.sin(radian)
    const zIndex = Math.round(100 + 50 * Math.cos(radian))
    const opacity = Math.max(0.4, Math.min(1, 0.4 + 0.6 * ((1 + Math.sin(radian)) / 2)))
    return { x, y, zIndex, opacity }
  }

  const isRelatedToActive = (itemId: number) => (activeNodeId ? getRelatedItems(activeNodeId).includes(itemId) : false)

  const onNodeKey = (event: KeyboardEvent<HTMLDivElement>, id: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggleItem(id)
    }
    if (event.key === 'Escape') resume()
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden bg-transparent" ref={containerRef} onClick={handleContainerClick}>
      <div className="relative flex h-full w-full max-w-4xl items-center justify-center">
        <div className="absolute flex h-full w-full items-center justify-center py-20" ref={orbitRef} style={{ perspective: '1000px' }}>
          <div className="absolute z-10 flex h-28 w-28 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-accent via-accent-text to-canvas">
            <div className="absolute h-32 w-32 animate-ping rounded-full border border-white/20 opacity-70"></div>
            <div className="absolute h-36 w-36 animate-ping rounded-full border border-white/10 opacity-50" style={{ animationDelay: '0.5s' }}></div>
            {center ?? <div className="h-8 w-8 rounded-full bg-white/80 backdrop-blur-md"></div>}
          </div>

          <div className="absolute rounded-full border border-white/10" style={{ width: radius * 2, height: radius * 2 }}></div>

          {timelineData.map((item, index) => {
            const position = calculateNodePosition(index, timelineData.length)
            const isExpanded = expandedItems[item.id]
            const isRelated = isRelatedToActive(item.id)
            const isPulsing = pulseEffect[item.id]
            const Icon = item.icon
            const glow = item.energy * 0.5 + 40

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                aria-expanded={!!isExpanded}
                aria-label={item.title}
                className={`absolute cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${autoRotate ? 'transition-opacity duration-500' : 'transition-all duration-700'}`}
                style={{ transform: `translate(${position.x}px, ${position.y}px)`, zIndex: isExpanded ? 200 : position.zIndex, opacity: isExpanded ? 1 : position.opacity }}
                onClick={e => {
                  e.stopPropagation()
                  toggleItem(item.id)
                }}
                onKeyDown={event => onNodeKey(event, item.id)}
              >
                <div
                  className={`absolute -inset-1 rounded-full ${isPulsing ? 'animate-pulse duration-1000' : ''}`}
                  style={{
                    background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)',
                    width: `${glow}px`,
                    height: `${glow}px`,
                    left: `-${(glow - 40) / 2}px`,
                    top: `-${(glow - 40) / 2}px`
                  }}
                ></div>

                <div
                  className={`flex h-10 w-10 transform items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isExpanded ? 'scale-150 border-white bg-white text-black shadow-lg shadow-white/30' : isRelated ? 'animate-pulse border-white bg-white/50 text-black' : 'border-white/40 bg-white/10 text-white backdrop-blur-sm'
                  }`}
                >
                  <Icon size={16} />
                </div>

                <div className={`absolute left-1/2 top-12 -translate-x-1/2 whitespace-nowrap text-center text-xs font-semibold tracking-wider transition-all duration-300 ${isExpanded ? 'scale-125 text-white' : 'text-white/70'}`}>
                  {item.title}
                </div>

                {isExpanded && (
                  <Card className="absolute left-1/2 top-20 w-64 -translate-x-1/2 cursor-default overflow-visible border-white/30 bg-black/90 shadow-xl shadow-white/10 backdrop-blur-lg" onClick={e => e.stopPropagation()}>
                    <div className="absolute -top-3 left-1/2 h-3 w-px -translate-x-1/2 bg-white/50"></div>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge className="border-accent bg-accent px-2 text-xs text-white">{item.category}</Badge>
                        <span className="font-mono text-xs text-white/50">{item.date}</span>
                      </div>
                      <CardTitle className="mt-2 text-sm text-white">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-white/80">
                      {item.content && <p className="mb-4 leading-relaxed">{item.content}</p>}

                      {item.groups && item.groups.some(group => group.items.length > 0) ? (
                        item.groups
                          .filter(group => group.items.length > 0)
                          .map(group => (
                            <div key={group.title} className="mt-4 border-t border-white/10 pt-3 first:mt-0 first:border-t-0 first:pt-0">
                              <div className="mb-2 flex items-center">
                                <FolderGit2 size={10} className="mr-1 text-white/70" />
                                <h4 className="text-xs font-medium uppercase tracking-wider text-white/70">{group.title}</h4>
                              </div>
                              <ul className="flex flex-col gap-1">
                                {group.items.map(link => (
                                  <li key={link.href}>
                                    <RouterLink to={link.href} className="inline-flex items-center gap-1 text-white hover:text-accent-text">
                                      {link.label} <ArrowUpRight size={10} />
                                    </RouterLink>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))
                      ) : (
                        labels.empty && <p className="text-white/50">{labels.empty}</p>
                      )}

                      {item.relatedIds.length > 0 && (
                        <div className="mt-4 border-t border-white/10 pt-3">
                          <div className="mb-2 flex items-center">
                            <Link size={10} className="mr-1 text-white/70" />
                            <h4 className="text-xs font-medium uppercase tracking-wider text-white/70">{labels.related}</h4>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {item.relatedIds.map(relatedId => {
                              const relatedItem = timelineData.find(i => i.id === relatedId)
                              return (
                                <Button
                                  key={relatedId}
                                  variant="outline"
                                  size="sm"
                                  className="flex h-6 items-center rounded-none border-white/20 bg-transparent px-2 py-0 text-xs text-white/80 transition-all hover:bg-white/10 hover:text-white"
                                  onClick={e => {
                                    e.stopPropagation()
                                    toggleItem(relatedId)
                                  }}
                                >
                                  {relatedItem?.title}
                                  <ArrowRight size={8} className="ml-1 text-white/60" />
                                </Button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
