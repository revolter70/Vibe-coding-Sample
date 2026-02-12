import { useState, useEffect, useRef } from 'react'
import { Settings, HelpCircle, SkipBack, Rewind, Play, Pause, FastForward, SkipForward } from 'lucide-react'

type View = 'landing' | 'recording' | 'transcription'

function App() {
  const [view, setView] = useState<View>('landing')
  const [language, setLanguage] = useState<'ko-KR' | 'en-US'>('ko-KR')
  const [transcription, setTranscription] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  const recognitionRef = useRef<any>(null)
  const isRecordingRef = useRef(false)
  const isPausedRef = useRef(false)

  useEffect(() => {
    isRecordingRef.current = isRecording
  }, [isRecording])

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.warn('Speech Recognition is not supported in this browser.')
    }
  }, [])

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return

    recognitionRef.current = new SpeechRecognition()
    recognitionRef.current.continuous = true
    recognitionRef.current.interimResults = true
    recognitionRef.current.lang = language

    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript
        }
      }
      if (finalTranscript) {
        setTranscription(prev => prev + (prev ? ' ' : '') + finalTranscript)
      }
    }

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error', event.error)
    }

    recognitionRef.current.onend = () => {
      if (isRecordingRef.current && !isPausedRef.current) {
        try {
          recognitionRef.current.start()
        } catch (e) {
          console.error('Failed to restart recognition', e)
        }
      }
    }

    recognitionRef.current.start()
    setIsRecording(true)
    setIsPaused(false)
    setView('recording')
  }

  const stopRecording = () => {
    setIsRecording(false)
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setView('transcription')
  }

  const togglePause = () => {
    if (isPaused) {
      if (recognitionRef.current) {
        recognitionRef.current.start()
      }
      setIsPaused(false)
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      setIsPaused(true)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(transcription)
  }

  const startNew = () => {
    setTranscription('')
    setView('landing')
  }

  const LandingLogo = () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M39.475 21.6262C40.358 21.4363 40.6863 21.5589 40.7581 21.5934C40.7876 21.655 40.8547 21.857 40.8082 22.3336C40.7408 23.0255 40.4502 24.0046 39.8572 25.2301C38.6799 27.6631 36.5085 30.6631 33.5858 33.5858C30.6631 36.5085 27.6632 38.6799 25.2301 39.8572C24.0046 40.4502 23.0255 40.7407 22.3336 40.8082C21.8571 40.8547 21.6551 40.7875 21.5934 40.7581C21.5589 40.6863 21.4363 40.358 21.6262 39.475C21.8562 38.4054 22.4689 36.9657 23.5038 35.2817C24.7575 33.2417 26.5497 30.9744 28.7621 28.762C30.9744 26.5497 33.2417 24.7574 35.2817 23.5037C36.9657 22.4689 38.4054 21.8562 39.475 21.6262ZM4.41189 29.2403L18.7597 43.5881C19.8813 44.7097 21.4027 44.9179 22.7217 44.7893C24.0585 44.659 25.5148 44.1631 26.9723 43.4579C29.9052 42.0387 33.2618 39.5667 36.4142 36.4142C39.5667 33.2618 42.0387 29.9052 43.4579 26.9723C44.1631 25.5148 44.659 24.0585 44.7893 22.7217C44.9179 21.4027 44.7097 19.8813 43.5881 18.7597L29.2403 4.41187C27.8527 3.02428 25.8765 3.02573 24.2861 3.36776C22.6081 3.72863 20.7334 4.58419 18.8396 5.74801C16.4978 7.18716 13.9881 9.18353 11.5858 11.5858C9.18354 13.988 7.18717 16.4978 5.74802 18.8396C4.58421 20.7334 3.72865 22.6081 3.36778 24.2861C3.02574 25.8765 3.02429 27.8527 4.41189 29.2403Z"
        fill="currentColor"
      ></path>
    </svg>
  )

  const RecordingLogo = () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"
        fill="currentColor"
      ></path>
    </svg>
  )

  return (
    <div className={`relative flex h-auto min-h-screen w-full flex-col ${view === 'recording' ? 'bg-[#111418] dark' : 'bg-neutral-50'} overflow-x-hidden font-['Inter', "Noto Sans", sans-serif]`}>
      <div className="layout-container flex h-full grow flex-col">
        {/* Header */}
        <header className={`flex items-center justify-between whitespace-nowrap border-b border-solid px-10 py-3 ${view === 'recording' ? 'border-b-[#282f39] text-white' : 'border-b-[#ededed] text-[#141414]'}`}>
          <div className="flex items-center gap-4">
            <div className="size-4">
              {view === 'landing' ? <LandingLogo /> : <RecordingLogo />}
            </div>
            <h2 className="text-lg font-bold leading-tight tracking-[-0.015em]">{view === 'landing' ? 'Voice Recorder' : 'VoiceNote'}</h2>
          </div>
          <div className="flex flex-1 justify-end gap-8">
            {view !== 'recording' && (
              <div className="flex items-center gap-9">
                <button onClick={() => setView('landing')} className="text-sm font-medium leading-normal">Home</button>
                <button className="text-sm font-medium leading-normal">{view === 'landing' ? 'Recordings' : 'Record'}</button>
                <button className="text-sm font-medium leading-normal">{view === 'landing' ? 'Settings' : 'Transcriptions'}</button>
                {view === 'transcription' && <button className="text-sm font-medium leading-normal">Settings</button>}
              </div>
            )}
            <button
              className={`flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 gap-2 text-sm font-bold leading-normal tracking-[0.015em] min-w-0 px-2.5 ${view === 'recording' ? 'bg-[#282f39] text-white' : 'bg-[#ededed] text-[#141414]'}`}
            >
              {view === 'recording' ? <Settings size={20} /> : <HelpCircle size={20} />}
            </button>
            <div
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
              style={{
                backgroundImage: `url("${view === 'recording'
                  ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAmlxkg2Wn-EB5FKIYuQ5-Nbw1zqcvQUWdTuo3gAzaRksA3jbtKnInQq5qYA5jI-24KdTYbbo8m30E87hwTWrXuSk1BXGxC2fq4CYQYI8fkLy0apRhJhdmumBvKFZiKSI5ggDUjIVbg7ZgXe9f1LQ490APbazApeRjAJPKOhmgZ4NpFoDdswLnT9bBZmMDjluqS6QSU-4GGqCWy1ZrM9CuZ2LCTSQ6pAkJI6biLtyMMznneWWSUGdMd_FxLrjfnpw4bL2T1T195rhx2'
                  : view === 'landing'
                    ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuBG12KZsGTzdvi1yjl2ILCM56Em4HcU4mpjAYymBJbKVvrZkVKEU4bipS8vkvSiZQJ-aJgclk-KPatAxbWyZvDrUHEu_IFjbzojcNDRK-m_loHtO8TSshDxxsnkS-2rhBnojvINI3_LoBl7osszpRuvGBKsZO262I4cy0U7U-GcHq9bFsqLXr34Ppea31A460FfGwmTVReQgQ5EABnPZPmjSSKJy7PLg_pmBD2_A_7BpXtnGwfQoSpvSQUxG90uQRtWxpCIx4tEstE5'
                    : 'https://lh3.googleusercontent.com/aida-public/AB6AXuAFQ1mnaNEk0SjCJQUwoOhoDdfDaoHcY08Fzmprt0gTcKFXwRfSvYFxfVbwsXBQFSid2lnZr5UPg6YxMcTU6xcbfDIGBNebLiQNLV8QbrNoicaiYJTphYI5uF9unRLJCr7mbPFymCxVK0sTIkYk0IrAEYMXYEhahRFwNkgFzcFILHVhGBurhHXeoKFWpgKkz2Miq0DiT9qr53LNHUmUgvUis5CX-pHec5vho7swFNxCunTKOhFDxjR6D-J2E4_WxHlQydcLnnPDIbsd'
                }")`
              }}
            ></div>
          </div>
        </header>

        {/* Main Content */}
        <div className="px-40 flex flex-1 justify-center py-5">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1">

            {view === 'landing' && (
              <>
                <div className="@container">
                  <div className="@[480px]:p-4">
                    <div
                      className="flex min-h-[480px] flex-col gap-6 bg-cover bg-center bg-no-repeat @[480px]:gap-8 @[480px]:rounded-lg items-center justify-center p-4"
                      style={{
                        backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuD8nh_CWXfDDVAPgbsmId3N95zcv89JWUqb3-MqXB9Z7wLKTCfWqU_N45e7zH9j_N25_HkvHdRS-W_4cbpxD4_AG-SgvoD0waqbQabH-s4G1A8LbF1R97sSYdq0ABL66_pQHGuYE6gnjMOIh3M0ddoRf28yO994Y6HIn6PRstk2s6M6AnVn62toIWo38ChkrOtBMFX4yll4guZiK0KePCUGczhNbb-P5s7_RWWM1kbewcqzMlvNBQZY6w2MKAzylVBSp9GB2sHXNzRH")',
                      }}
                    >
                      <div className="flex flex-col gap-2 text-center">
                        <h1 className="text-white text-4xl font-black leading-tight tracking-[-0.033em] @[480px]:text-5xl">Capture your thoughts, effortlessly.</h1>
                        <h2 className="text-white text-sm font-normal leading-normal @[480px]:text-base">Start recording your voice with a single click. Transcribe your recordings into text with ease.</h2>
                      </div>
                      <button
                        onClick={startRecording}
                        className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 @[480px]:h-12 @[480px]:px-5 bg-[#1a1a1a] text-neutral-50 text-sm font-bold leading-normal tracking-[0.015em] @[480px]:text-base"
                      >
                        <span className="truncate">Record</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex px-4 py-3">
                  <div className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#ededed] p-1">
                    <button
                      onClick={() => setLanguage('ko-KR')}
                      className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium leading-normal ${language === 'ko-KR' ? 'bg-neutral-50 shadow-[0_0_4px_rgba(0,0,0,0.1)] text-[#141414]' : 'text-neutral-500'}`}
                    >
                      Korean
                    </button>
                    <button
                      onClick={() => setLanguage('en-US')}
                      className={`flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium leading-normal ${language === 'en-US' ? 'bg-neutral-50 shadow-[0_0_4px_rgba(0,0,0,0.1)] text-[#141414]' : 'text-neutral-500'}`}
                    >
                      English
                    </button>
                  </div>
                </div>
              </>
            )}

            {view === 'recording' && (
              <>
                <h2 className="text-white tracking-light text-[28px] font-bold leading-tight px-4 text-center pb-3 pt-5">Recording...</h2>
                <div className="flex flex-col items-stretch gap-6 bg-[#111418] px-4 pb-4 pt-3 text-white">
                  <div className="flex items-center justify-center py-7">
                    <div
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-lg size-64"
                      style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAIqeTzQlt54PwYpE2r7gtX9Olwidw4XHtOq8LZwYWosGNsZ47I7RC-R7FikYRVi4PeBpmJD3E4JxOlPNHOb1SUY7IN7Su64xW8cUVH8vih1FuYsC7TOx1yphF-F5OSQFtuB2Fr2nRK97-evhhcla05cvVKOiVQLtN5-9GB0BJqAU82d1gs5SgzMIk0BkjveNePLWAdAt6hkGDoCF1YiwFLF8f61ak9Arq_KUIdbdN3qlImv1JuSo4tgl8L6K9uLJtbPkJDfbpzSylg")' }}
                    ></div>
                  </div>
                  <div className="text-center">
                    <p className="text-white text-[22px] font-bold leading-tight tracking-[-0.015em] truncate">Recording in progress</p>
                    <p className="text-[#9da8b9] text-base font-normal leading-normal truncate">VoiceNote</p>
                  </div>
                  <div className="flex items-center justify-center gap-6 pt-1">
                    <button className="flex shrink-0 items-center justify-center rounded-full size-10 text-white"><SkipBack size={32} fill="currentColor" /></button>
                    <button className="flex shrink-0 items-center justify-center rounded-full size-10 text-white"><Rewind size={32} fill="currentColor" /></button>
                    <button onClick={togglePause} className="flex shrink-0 items-center justify-center rounded-full size-16 bg-[#0d4ca5] text-white">
                      {isPaused ? <Play size={32} fill="currentColor" /> : <Pause size={32} fill="currentColor" />}
                    </button>
                    <button className="flex shrink-0 items-center justify-center rounded-full size-10 text-white"><FastForward size={32} fill="currentColor" /></button>
                    <button className="flex shrink-0 items-center justify-center rounded-full size-10 text-white"><SkipForward size={32} fill="currentColor" /></button>
                  </div>
                </div>
                <div className="flex justify-center">
                  <div className="flex flex-1 gap-3 flex-wrap px-4 py-3 max-w-[480px] justify-center">
                    <button
                      onClick={togglePause}
                      className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#282f39] text-white text-sm font-bold leading-normal tracking-[0.015em] grow"
                    >
                      <span className="truncate">{isPaused ? 'Resume' : 'Pause'}</span>
                    </button>
                    <button
                      onClick={stopRecording}
                      className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#0d4ca5] text-white text-sm font-bold leading-normal tracking-[0.015em] grow"
                    >
                      <span className="truncate">Stop</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {view === 'transcription' && (
              <>
                <div className="flex flex-wrap justify-between gap-3 p-4">
                  <p className="text-[#141414] tracking-light text-[32px] font-bold leading-tight min-w-72">Transcription</p>
                </div>
                <div className="p-4">
                  <div className="flex items-stretch justify-between gap-4 rounded-lg">
                    <div className="flex flex-[2_2_0px] flex-col gap-4">
                      <div className="flex flex-col gap-1">
                        <p className="text-[#141414] text-base font-bold leading-tight">Transcription Results</p>
                        <p className="text-neutral-500 text-sm font-normal leading-normal">
                          {transcription || "No transcription available."}
                        </p>
                      </div>
                      <button
                        onClick={handleCopy}
                        className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-8 px-4 flex-row-reverse bg-[#ededed] text-[#141414] text-sm font-medium leading-normal w-fit"
                      >
                        <span className="truncate">Copy</span>
                      </button>
                    </div>
                    <div
                      className="w-full bg-center bg-no-repeat aspect-video bg-cover rounded-lg flex-1"
                      style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDx0wxOGnN568vN7rSLUTjs7dvFwayihYG6DaFgWZoN9M8LEGXdAaPghFOf_irxXlV0nSFvoLV_1L5XaldDLbnQRuqGnkI29ySxJzoxo_1gYCM6uI_fCa3bK83mcfp84sgjZVHEK6L4aN7Fjlh9kwvzbE6BI86BplTmb8eN6pov11amhYhaJghMNXaTTSoHZKmuPhJIo9mH_OBGIQ8VWIS26ntrVNN03imJXsn_qzvMw9z6h4efngDDAx4OHrhPI0aQXPDvw8fWn6dW")' }}
                    ></div>
                  </div>
                </div>
                <div className="flex px-4 py-3 justify-start">
                  <button
                    onClick={startNew}
                    className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#ededed] text-[#141414] text-sm font-bold leading-normal tracking-[0.015em]"
                  >
                    <span className="truncate">Start New</span>
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

export default App
