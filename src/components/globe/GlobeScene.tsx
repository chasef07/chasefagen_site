'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

import { useMediaQuery } from '@/components/globe/useMediaQuery'
import {
  journeyRoute,
  journeyStopKey,
  type JourneyStop,
} from '@/content/world-journey'

type Ring = [longitude: number, latitude: number][]

export type GeoJSON = {
  features: {
    geometry:
      | { type: 'Polygon'; coordinates: Ring[] }
      | { type: 'MultiPolygon'; coordinates: Ring[][] }
  }[]
}

const colors = {
  scene: '#f3eee3',
  sphere: '#fbf8f2',
  outline: '#b5a990',
  marker: '#a8461f',
  label: '#211c16',
  labelMuted: '#6b6257',
}

const initialRotation =
  -((journeyRoute.at(-1)?.coordinates[1] ?? 0) + 90) * (Math.PI / 180)

function toVector(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  )
}

function arcPoints(start: THREE.Vector3, end: THREE.Vector3, radius: number) {
  const height = Math.min(start.distanceTo(end) * 0.3, 0.8)
  return Array.from({ length: 51 }, (_, index) => {
    const t = index / 50
    return new THREE.Vector3()
      .lerpVectors(start, end, t)
      .normalize()
      .multiplyScalar(radius + Math.sin(t * Math.PI) * height)
  })
}

function outlines(geoData: GeoJSON, radius: number): THREE.Vector3[][] {
  return geoData.features
    .flatMap(({ geometry }) =>
      geometry.type === 'Polygon'
        ? geometry.coordinates
        : geometry.coordinates.flat(),
    )
    .filter((ring) => ring.length > 1)
    .map((ring) => ring.map(([lng, lat]) => toVector(lat, lng, radius)))
}

function formatCoordinate(value: number, axis: 'NS' | 'EW', digits: number) {
  return `${Math.abs(value).toFixed(digits)}${value >= 0 ? axis[0] : axis[1]}`
}

function LocationMarker({
  stop,
  position,
  index,
  isActive,
  isCurrent,
  reduceMotion,
  size,
  compact,
  onHover,
  onLeave,
  onClick,
}: {
  stop: JourneyStop
  position: THREE.Vector3
  index: number
  isActive: boolean
  isCurrent: boolean
  reduceMotion: boolean
  size: number
  compact: boolean
  onHover: () => void
  onLeave: () => void
  onClick: () => void
}) {
  const markerRef = useRef<THREE.Mesh>(null)
  const pulseRef = useRef<THREE.Mesh>(null)
  const pulseMaterialRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame((state) => {
    markerRef.current?.scale.setScalar(isActive ? 1.5 : 1)
    if (pulseRef.current && pulseMaterialRef.current) {
      const cycle = reduceMotion
        ? 0.35
        : (Math.sin(state.clock.elapsedTime * 2.5 + index) + 1) / 2
      pulseRef.current.scale.setScalar(1.5 + cycle * 1.25)
      pulseMaterialRef.current.opacity = 0.32 - cycle * 0.2
    }
  })

  const digits = compact ? 2 : 4
  const coordinateClass = `font-mono tracking-wide ${compact ? 'text-[10px]' : 'text-xs'}`

  return (
    <group position={position}>
      {isCurrent && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[size * 0.75, 20, 20]} />
          <meshBasicMaterial
            ref={pulseMaterialRef}
            color={colors.marker}
            transparent
            opacity={0.24}
            depthWrite={false}
          />
        </mesh>
      )}
      <mesh
        ref={markerRef}
        onPointerOver={onHover}
        onPointerOut={onLeave}
        onClick={onClick}
      >
        {isCurrent ? (
          <sphereGeometry args={[size * 0.65, 20, 20]} />
        ) : (
          <boxGeometry args={[size, size, size]} />
        )}
        <meshStandardMaterial color={colors.marker} />
      </mesh>

      {isActive && (
        <Html
          position={[size * 2.2, size * 1.5, 0]}
          style={{
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            maxWidth: compact ? '120px' : 'none',
          }}
          distanceFactor={compact ? 3.8 : 3}
        >
          <div className="transition-opacity duration-200">
            <div
              className={`font-mono font-medium tracking-wider uppercase ${compact ? 'text-[11px]' : 'text-sm'}`}
              style={{ color: colors.label }}
            >
              {stop.stopName ?? stop.name}
            </div>
            <div
              className={coordinateClass}
              style={{ color: colors.labelMuted }}
            >
              {formatCoordinate(stop.coordinates[0], 'NS', digits)},
            </div>
            <div
              className={coordinateClass}
              style={{ color: colors.labelMuted }}
            >
              {formatCoordinate(stop.coordinates[1], 'EW', digits)}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

function Scene({
  onSelect,
  selected,
  geoData,
  isMobile,
}: {
  onSelect: (stop: JourneyStop | null) => void
  selected: JourneyStop | null
  geoData: GeoJSON | null
  isMobile: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const resumeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  const radius = isMobile ? 1.75 : 2
  const markerSize = isMobile ? 0.052 : 0.04
  const selectedKey = selected ? journeyStopKey(selected) : null

  useEffect(() => () => clearTimeout(resumeTimer.current), [])

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.1
    }
  })

  const outlineLines = useMemo(
    () =>
      (geoData ? outlines(geoData, radius * 1.001) : []).map(
        (points, index) => (
          <Line
            key={index}
            points={points}
            color={colors.outline}
            lineWidth={0.8}
          />
        ),
      ),
    [geoData, radius],
  )
  const arcs = useMemo(
    () =>
      journeyRoute
        .slice(1)
        .map((stop, index) =>
          arcPoints(
            toVector(...journeyRoute[index].coordinates, radius),
            toVector(...stop.coordinates, radius),
            radius,
          ),
        ),
    [radius],
  )
  const markers = useMemo(
    () =>
      journeyRoute.map((stop) => ({
        stop,
        key: journeyStopKey(stop),
        position: toVector(...stop.coordinates, radius * 1.01),
      })),
    [radius],
  )

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={0.5} />

      <OrbitControls
        enableZoom
        enablePan={false}
        minDistance={isMobile ? 2.6 : 3}
        maxDistance={isMobile ? 6.8 : 8}
        rotateSpeed={isMobile ? 0.8 : 1}
        enableDamping
        dampingFactor={0.08}
        autoRotate={false}
        onStart={() => {
          clearTimeout(resumeTimer.current)
          setAutoRotate(false)
        }}
        onEnd={() => {
          clearTimeout(resumeTimer.current)
          resumeTimer.current = setTimeout(() => setAutoRotate(true), 1400)
        }}
      />

      <group ref={groupRef} rotation-y={initialRotation}>
        <mesh>
          <sphereGeometry args={[radius, 48, 48]} />
          <meshBasicMaterial color={colors.sphere} />
        </mesh>
        {outlineLines}
        {arcs.map((points, index) => (
          <Line
            key={index}
            points={points}
            color={colors.marker}
            lineWidth={isMobile ? 1.1 : 1.5}
            transparent
            opacity={0.6}
          />
        ))}
        {markers.map(({ stop, key, position }, index) => (
          <LocationMarker
            key={key}
            stop={stop}
            position={position}
            index={index}
            isActive={hoveredKey === key || selectedKey === key}
            isCurrent={index === markers.length - 1}
            reduceMotion={reduceMotion}
            size={markerSize}
            compact={isMobile}
            onHover={() => setHoveredKey(key)}
            onLeave={() => setHoveredKey(null)}
            onClick={() => onSelect(selectedKey === key ? null : stop)}
          />
        ))}
      </group>
    </>
  )
}

export default function GlobeScene({
  onSelect,
  selected,
  geoData,
  isMobile,
  onReady,
}: {
  onSelect: (stop: JourneyStop | null) => void
  selected: JourneyStop | null
  geoData: GeoJSON | null
  isMobile: boolean
  onReady: () => void
}) {
  const [isReady, setIsReady] = useState(false)

  return (
    <div className="relative h-full w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-sm tracking-wider transition-opacity duration-700"
        style={{ color: colors.labelMuted, opacity: isReady ? 0 : 1 }}
      >
        LOADING GLOBE...
      </div>

      <Canvas
        camera={{
          position: [0, 0, isMobile ? 6.9 : 7.6],
          fov: isMobile ? 47 : 45,
        }}
        style={{
          background: 'transparent',
          width: '100%',
          height: '100%',
          opacity: isReady ? 1 : 0,
          transition: 'opacity 0.7s ease-in-out',
        }}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(colors.scene, 0)
          requestAnimationFrame(() => {
            setIsReady(true)
            onReady()
          })
        }}
      >
        <Scene
          onSelect={onSelect}
          selected={selected}
          geoData={geoData}
          isMobile={isMobile}
        />
      </Canvas>
    </div>
  )
}
