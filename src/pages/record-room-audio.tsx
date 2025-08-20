/** biome-ignore-all lint/suspicious/noConsole: developer only */
import { useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'

type RecordRoomAudioParams = {
  roomId: string
}

const isRecordingSupported =
  !!navigator.mediaDevices &&
  typeof navigator.mediaDevices.getUserMedia === 'function' &&
  typeof window.MediaRecorder === 'function'

const INTERVAL = 5000

export function RecordRoomAudio() {
  const [isRecording, setIsRecording] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const params = useParams<RecordRoomAudioParams>()

  if (!params.roomId) {
    return <Navigate replace to="/" />
  }
  function stopRecording() {
    setIsRecording(false)

    if (recorder.current && recorder.current.state !== 'inactive') {
      recorder.current.stop()
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
  }

  function createRecorder(audio: MediaStream) {
    
    recorder.current = new MediaRecorder(audio, {
      mimeType: 'audio/webm',
      audioBitsPerSecond: 64_000,
    })

    recorder.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        uploadAudio(event.data)
      }
    }
    
    recorder.current.start()
  }

  async function uploadAudio(audio: Blob) {
    const formData = new FormData()

    formData.append('file', audio, 'audio.webm')

    await fetch(`http://localhost:3000/rooms/${params.roomId}/audio`, {
      method: 'POST',
      body: formData,
    })
  }

  async function startRecording() {
    if (!isRecordingSupported) {
      alert('Seu navegador nao suporta gravação de áudio!')
      return
    }

    setIsRecording(true)

    const audio = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44_000,
      },
    })

    createRecorder(audio)
    
    intervalRef.current = setInterval(() => {
      recorder.current?.stop()

      createRecorder(audio)
    }, INTERVAL)
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3">
      {isRecording && (
        <>
          <Button onClick={stopRecording}>Para gravação</Button>
          <span>Gravando...</span>
        </>
      )}
      {!isRecording && (
        <>
          <Button onClick={startRecording}>Começar gravação</Button>
          <span>Pausado</span>
        </>
      )}
    </div>
  )
}
