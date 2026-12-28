'use client'
import { useRef, useState } from 'react'
import PauseIcon from '@/assets/icons/pause.svg'
import PlayIcon from '@/assets/icons/play.svg'
import { formatClock } from '@/lib/format/number'
export interface AudioLabels {
  readonly title: string
  readonly play: string
  readonly pause: string
  readonly seek: string
  readonly speed: string
  readonly speedValues: readonly string[]
  readonly transcript: string
  readonly showTranscript: string
  readonly hideTranscript: string
  readonly error: string
}
const SPEEDS = [1, 1.25, 1.5] as const
export function AudioPlayer({
  src,
  durationSec,
  transcript,
  labels,
}: {
  src: string
  durationSec: number | null | undefined
  transcript: string | null | undefined
  labels: AudioLabels
}) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(durationSec ?? 0)
  const [speedIndex, setSpeedIndex] = useState(0)
  const [failed, setFailed] = useState(false)
  const [showTranscript, setShowTranscript] = useState(false)
  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    try {
      await audio.play()
    } catch {
      setFailed(true)
    }
  }
  const cycleSpeed = () => {
    const next = (speedIndex + 1) % SPEEDS.length
    setSpeedIndex(next)
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[next] ?? 1
  }
  return (
    <section aria-label={labels.title} className="bg-ink p-5 text-paper md:p-6">
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration)
        }}
        onError={() => setFailed(true)}
      />
      <p className="mb-3 text-sm font-bold text-gold">{labels.title}</p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => void toggle()}
          aria-label={playing ? labels.pause : labels.play}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink"
        >
          {playing ? (
            <PauseIcon aria-hidden="true" className="size-6" />
          ) : (
            <PlayIcon aria-hidden="true" className="size-6" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 1}
          step={0.1}
          value={Math.min(time, duration > 0 ? duration : 1)}
          aria-label={labels.seek}
          onChange={(e) => {
            const value = Number(e.target.value)
            setTime(value)
            if (audioRef.current) audioRef.current.currentTime = value
          }}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-gold"
        />
        <span className="shrink-0 text-sm tabular-nums" dir="ltr">
          {formatClock(time)} / {formatClock(duration)}
        </span>
        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={`${labels.speed}: ${labels.speedValues[speedIndex] ?? ''}`}
          className="min-h-11 min-w-11 shrink-0 rounded-xs border border-paper/40 px-3 text-sm"
        >
          {labels.speedValues[speedIndex]}
        </button>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-sm text-gold">
          {labels.error}
        </p>
      )}
      {transcript && (
        <div className="mt-4 border-t border-paper/20 pt-3">
          <button
            type="button"
            aria-expanded={showTranscript}
            aria-controls="audio-transcript"
            onClick={() => setShowTranscript((v) => !v)}
            className="min-h-11 text-sm font-bold underline underline-offset-4"
          >
            {labels.transcript} · {showTranscript ? labels.hideTranscript : labels.showTranscript}
          </button>
          <p
            id="audio-transcript"
            hidden={!showTranscript}
            className="mt-2 text-base leading-loose text-paper/90"
          >
            {transcript}
          </p>
        </div>
      )}
    </section>
  )
}
