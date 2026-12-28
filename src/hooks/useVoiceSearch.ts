import { useCallback, useRef, useState } from 'react'

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

/** Triggers browser voice recognition when available and exposes clear permission/error feedback. */
export function useVoiceSearch(onTranscript: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)

  const clearVoiceError = useCallback(() => setVoiceError(null), [])

  const startVoiceSearch = useCallback(() => {
    setVoiceError(null)

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      return
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition
    if (!Recognition) {
      setVoiceError('Voice search is not supported in this browser. Try Chrome or Edge.')
      return
    }

    try {
      const recognition = new Recognition()
      recognition.lang = 'en-GB'
      recognition.interimResults = false
      recognition.maxAlternatives = 1
      recognitionRef.current = recognition

      setListening(true)
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim()
        if (transcript) onTranscript(transcript)
      }
      recognition.onerror = (event) => {
        setListening(false)
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError('Microphone permission denied. Please allow mic access in browser settings.')
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech detected. Tap the mic and try again.')
        } else if (event.error !== 'aborted') {
          setVoiceError('Voice search could not start. Please try again.')
        }
      }
      recognition.onend = () => {
        setListening(false)
        recognitionRef.current = null
      }
      recognition.start()
    } catch {
      setListening(false)
      setVoiceError('Unable to access microphone.')
    }
  }, [listening, onTranscript])

  return { listening, voiceError, clearVoiceError, startVoiceSearch }
}
