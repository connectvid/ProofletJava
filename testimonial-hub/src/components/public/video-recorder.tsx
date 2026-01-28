'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Video, Square, Play, Pause, RotateCcw, Camera, AlertCircle } from 'lucide-react'

type RecorderStatus = 'idle' | 'requesting' | 'ready' | 'recording' | 'recorded' | 'playing' | 'error'

interface VideoRecorderProps {
  maxDuration: number // in seconds
  onRecordingComplete: (blob: Blob) => void
  onError?: (error: string) => void
}

export function VideoRecorder({ maxDuration, onRecordingComplete, onError }: VideoRecorderProps) {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [recordedTime, setRecordedTime] = useState(0)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const previewRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Cleanup function
  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return cleanup
  }, [cleanup])

  // Request camera permission
  const requestPermission = async () => {
    setStatus('requesting')
    setErrorMessage('')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setStatus('ready')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to access camera'
      setErrorMessage(message)
      setStatus('error')
      onError?.(message)
    }
  }

  // Start recording
  const startRecording = () => {
    if (!streamRef.current) return

    chunksRef.current = []
    setRecordedTime(0)

    try {
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4'

      const mediaRecorder = new MediaRecorder(streamRef.current, {
        mimeType,
        videoBitsPerSecond: 2500000
      })

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType })
        setRecordedBlob(blob)

        // Set up preview
        if (previewRef.current) {
          previewRef.current.src = URL.createObjectURL(blob)
        }

        // Stop the camera stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
        }

        setStatus('recorded')
        onRecordingComplete(blob)
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start(1000) // Collect data every second
      setStatus('recording')

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordedTime(prev => {
          const newTime = prev + 1
          if (newTime >= maxDuration) {
            stopRecording()
          }
          return newTime
        })
      }, 1000)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start recording'
      setErrorMessage(message)
      setStatus('error')
      onError?.(message)
    }
  }

  // Stop recording
  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }

  // Play preview
  const playPreview = () => {
    if (previewRef.current) {
      previewRef.current.play()
      setStatus('playing')
    }
  }

  // Pause preview
  const pausePreview = () => {
    if (previewRef.current) {
      previewRef.current.pause()
      setStatus('recorded')
    }
  }

  // Re-record
  const reRecord = () => {
    setRecordedBlob(null)
    setRecordedTime(0)
    if (previewRef.current) {
      previewRef.current.src = ''
    }
    setStatus('idle')
  }

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Handle preview video ended
  const handlePreviewEnded = () => {
    setStatus('recorded')
  }

  return (
    <div className="space-y-4">
      {/* Video container */}
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
        {/* Camera preview (during idle, requesting, ready, recording) */}
        {(status === 'idle' || status === 'requesting' || status === 'ready' || status === 'recording') && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        )}

        {/* Recorded video preview */}
        {(status === 'recorded' || status === 'playing') && (
          <video
            ref={previewRef}
            playsInline
            onEnded={handlePreviewEnded}
            className="w-full h-full object-cover"
          />
        )}

        {/* Idle state overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900">
            <Camera className="w-16 h-16 text-gray-400 mb-4" />
            <p className="text-gray-400 text-sm mb-4">Click below to enable your camera</p>
          </div>
        )}

        {/* Requesting permission overlay */}
        {status === 'requesting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-white text-sm">Requesting camera access...</p>
          </div>
        )}

        {/* Error state overlay */}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 p-4">
            <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
            <p className="text-white text-sm text-center mb-2">Camera Error</p>
            <p className="text-gray-400 text-xs text-center mb-4">{errorMessage}</p>
          </div>
        )}

        {/* Recording indicator */}
        {status === 'recording' && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 px-3 py-1.5 rounded-full">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white text-sm font-medium">
              {formatTime(recordedTime)} / {formatTime(maxDuration)}
            </span>
          </div>
        )}

        {/* Time display for ready state */}
        {status === 'ready' && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 px-3 py-1.5 rounded-full">
            <span className="text-white text-sm font-medium">
              Max: {formatTime(maxDuration)}
            </span>
          </div>
        )}

        {/* Play button overlay for recorded state */}
        {status === 'recorded' && (
          <button
            onClick={playPreview}
            className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
          >
            <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
              <Play className="w-8 h-8 text-gray-900 ml-1" />
            </div>
          </button>
        )}
      </div>

      {/* Progress bar during recording */}
      {status === 'recording' && (
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-red-500 transition-all duration-1000"
            style={{ width: `${(recordedTime / maxDuration) * 100}%` }}
          />
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {/* Idle state: Enable camera button */}
        {status === 'idle' && (
          <Button onClick={requestPermission} className="gap-2">
            <Camera className="w-4 h-4" />
            Enable Camera
          </Button>
        )}

        {/* Error state: Retry button */}
        {status === 'error' && (
          <Button onClick={requestPermission} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            Try Again
          </Button>
        )}

        {/* Ready state: Start recording button */}
        {status === 'ready' && (
          <Button onClick={startRecording} className="gap-2 bg-red-600 hover:bg-red-700">
            <Video className="w-4 h-4" />
            Start Recording
          </Button>
        )}

        {/* Recording state: Stop button */}
        {status === 'recording' && (
          <Button onClick={stopRecording} variant="destructive" className="gap-2">
            <Square className="w-4 h-4" />
            Stop Recording
          </Button>
        )}

        {/* Recorded state: Play and re-record buttons */}
        {status === 'recorded' && (
          <>
            <Button onClick={playPreview} variant="outline" className="gap-2">
              <Play className="w-4 h-4" />
              Play
            </Button>
            <Button onClick={reRecord} variant="outline" className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Re-record
            </Button>
          </>
        )}

        {/* Playing state: Pause and re-record buttons */}
        {status === 'playing' && (
          <>
            <Button onClick={pausePreview} variant="outline" className="gap-2">
              <Pause className="w-4 h-4" />
              Pause
            </Button>
            <Button onClick={reRecord} variant="outline" className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Re-record
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
