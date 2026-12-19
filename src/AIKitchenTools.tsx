
import { useEffect, useMemo, useState } from 'react'
import {
  Camera,
  ChefHat,
  Clock,
  ImagePlus,
  LoaderCircle,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

const API_URL = 'https://festive-food-ai.onrender.com'
const TOKEN_KEY = 'festive_token'

type CookingRecipe = {
  name: string
  ingredients: string
  instructions: string
  time?: string
}

type AIKitchenToolsProps = {
  recipes: CookingRecipe[]
}

function getSteps(instructions: string): string[] {
  const lines = instructions
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)

  const numbered = lines
    .map(line => line.replace(/^\s*(?:\d+[\.\):]|[-•*])\s*/, '').trim())
    .filter(Boolean)

  return numbered.length > 1 ? numbered : [instructions.trim()]
}

function AIKitchenTools({ recipes }: AIKitchenToolsProps) {
  const availableRecipes = useMemo(
    () => recipes.filter(recipe => recipe.instructions.trim()),
    [recipes],
  )

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [speaking, setSpeaking] = useState(false)

  const [timerMinutes, setTimerMinutes] = useState('5')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerMessage, setTimerMessage] = useState('Timer is ready.')

  const [imagePreview, setImagePreview] = useState('')
  const [imageData, setImageData] = useState('')
  const [extraNote, setExtraNote] = useState('')
  const [imageLoading, setImageLoading] = useState(false)
  const [imageError, setImageError] = useState('')
  const [imageResult, setImageResult] = useState('')
  const [imageSaved, setImageSaved] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)

  const [question, setQuestion] = useState('')
  const [assistantAnswer, setAssistantAnswer] = useState('')
  const [assistantLoading, setAssistantLoading] = useState(false)
  const [assistantError, setAssistantError] = useState('')

  const currentRecipe = availableRecipes[selectedIndex]
  const steps = currentRecipe ? getSteps(currentRecipe.instructions) : []
  const currentStep = steps[stepIndex] || ''

  // ================= COOKING TIMER =================

  useEffect(() => {
    if (!timerRunning) return

    const interval = window.setInterval(() => {
      setSecondsLeft(current => {
        if (current <= 1) {
          window.clearInterval(interval)
          setTimerRunning(false)
          setTimerMessage('Time is up! Check your food. 🔔')
          return 0
        }

        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [timerRunning])

  // ================= CLEAN UP VOICE =================

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // ================= TIMER HELPERS =================

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  const startTimer = () => {
    if (secondsLeft > 0) {
      setTimerRunning(true)
      setTimerMessage('Timer running...')
      return
    }

    const minutes = Number(timerMinutes)

    if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 180) {
      setTimerMessage('Enter a time between 1 and 180 minutes.')
      return
    }

    setSecondsLeft(Math.round(minutes * 60))
    setTimerRunning(true)
    setTimerMessage('Timer running...')
  }

  const resetTimer = () => {
    setTimerRunning(false)
    setSecondsLeft(0)
    setTimerMessage('Timer is ready.')
  }

  // ================= VOICE COOKING =================

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    setSpeaking(false)
  }

  const speakCurrentStep = () => {
    if (!currentStep || !currentRecipe) return

    if (!('speechSynthesis' in window)) {
      alert('Voice instructions are not supported in this browser.')
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(
      `${currentRecipe.name}. Step ${stepIndex + 1}. ${currentStep}`,
    )

    utterance.lang = 'en-IN'
    utterance.rate = 0.9

    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  const changeRecipe = (index: number) => {
    stopSpeaking()
    setSelectedIndex(index)
    setStepIndex(0)
    setAssistantAnswer('')
    setAssistantError('')
  }

  const nextStep = () => {
    stopSpeaking()
    setStepIndex(current => Math.min(current + 1, steps.length - 1))
  }

  const previousStep = () => {
    stopSpeaking()
    setStepIndex(current => Math.max(current - 1, 0))
  }

  // ================= AI COOKING ASSISTANT =================

  const askAssistant = async () => {
    if (!question.trim()) {
      setAssistantError('Please enter your cooking question.')
      return
    }

    setAssistantLoading(true)
    setAssistantError('')
    setAssistantAnswer('')

    try {
      const response = await fetch(`${API_URL}/cooking-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question.trim(),
          recipe_context: currentRecipe
            ? `${currentRecipe.name}\nIngredients: ${currentRecipe.ingredients}\nInstructions:\n${currentRecipe.instructions}`
            : '',
          current_step: currentStep,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'The cooking assistant could not respond.',
        )
      }

      setAssistantAnswer(data.answer || 'No answer was returned.')
    } catch (error) {
      setAssistantError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.',
      )
    } finally {
      setAssistantLoading(false)
    }
  }

  // ================= IMAGE UPLOAD =================

  const handleImage = (file?: File) => {
    setImageError('')
    setImageResult('')
    setImageSaved(false)

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImageError('Please select an image file.')
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageError('Please upload a JPG, PNG or WEBP image.')
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setImageError('Please choose an image smaller than 8 MB.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      const result = String(reader.result || '')
      setImagePreview(result)
      setImageData(result)
    }

    reader.onerror = () => {
      setImageError('Could not read this image. Please try another one.')
    }

    reader.readAsDataURL(file)
  }

  // ================= IMAGE ANALYSIS =================

  const analyzeImage = async () => {
    if (!imageData) {
      setImageError('Please upload a food or ingredient photo first.')
      return
    }

    setImageLoading(true)
    setImageError('')
    setImageResult('')
    setImageSaved(false)

    try {
      const response = await fetch(`${API_URL}/analyze-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_data: imageData,
          extra_note: extraNote.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to analyze this image.')
      }

      setImageResult(data.analysis || 'No analysis was returned.')
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.',
      )
    } finally {
      setImageLoading(false)
    }
  }

  // ================= SAVE IMAGE RECIPE =================

  const saveImageRecipe = async () => {
    if (!imageResult || saveLoading) return

    // Get the Supabase access token saved during login.
    const token = localStorage.getItem(TOKEN_KEY)

    if (!token) {
      setImageError('Please sign in before saving a recipe.')
      return
    }

    setSaveLoading(true)
    setImageError('')

    try {
      const firstLine = imageResult
        .split('\n')
        .find(line => line.trim())
        ?.replace(/^[#*\s🎄🍽️]+/, '')
        .trim()

      const response = await fetch(`${API_URL}/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          recipe_name: firstLine || 'Image Generated Recipe',
          ingredients: 'Ingredients identified from uploaded image.',
          prep_time: 0,
          recipe: imageResult,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Your session has expired. Please sign in again.')
        }

        throw new Error(data.detail || 'Could not save this recipe.')
      }

      setImageSaved(true)
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : 'Could not save this recipe.',
      )
    } finally {
      setSaveLoading(false)
    }
  }

  // ================= REMOVE IMAGE =================

  const removeImage = () => {
    setImagePreview('')
    setImageData('')
    setImageResult('')
    setImageSaved(false)
    setImageError('')
    setExtraNote('')
  }

  // ================= UI =================

  return (
    <section id="ai-tools" className="max-w-[1400px] mx-auto px-5 md:px-10 py-12">
      <div className="text-center mb-9">
        <span className="inline-flex items-center gap-2 bg-[#174b35] text-white rounded-full px-5 py-2 text-sm font-bold">
          <Sparkles size={16} /> YOUR SMART KITCHEN
        </span>

        <h2 className="font-serif text-3xl md:text-4xl font-bold mt-4">
          Meet Your AI Cooking Assistant
        </h2>

        <p className="text-[#776c60] mt-3">
          Cook step by step, ask questions and turn food photos into recipes.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-7 items-start">

        {/* GUIDED COOKING */}

        <div className="bg-white border border-[#eadbc4] rounded-[30px] shadow-md overflow-hidden">
          <div className="bg-[#174b35] text-white p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
                <ChefHat size={26} />
              </div>

              <div>
                <p className="text-[#f2d27c] text-xs font-bold tracking-widest">
                  STEP-BY-STEP MODE
                </p>

                <h3 className="font-serif text-2xl font-bold">
                  Guided Cooking
                </h3>
              </div>
            </div>
          </div>

          <div className="p-6">
            {availableRecipes.length === 0 ? (
              <p className="text-[#776c60]">
                No recipes are available yet.
              </p>
            ) : (
              <>
                <label className="block text-sm font-bold mb-2">
                  Choose a recipe
                </label>

                <select
                  value={selectedIndex}
                  onChange={event => changeRecipe(Number(event.target.value))}
                  className="w-full rounded-xl border border-[#d8c6ac] bg-[#fff9ef] px-4 py-3 outline-none focus:border-[#174b35]"
                >
                  {availableRecipes.map((recipe, index) => (
                    <option key={`${recipe.name}-${index}`} value={index}>
                      {recipe.name}
                    </option>
                  ))}
                </select>

                {currentRecipe && (
                  <>
                    <div className="mt-5 flex flex-wrap justify-between gap-2 items-center">
                      <h4 className="font-serif font-bold text-xl">
                        {currentRecipe.name}
                      </h4>

                      <span className="text-sm text-[#776c60]">
                        <Clock size={15} className="inline mr-1" />
                        {currentRecipe.time || 'Time varies'}
                      </span>
                    </div>

                    <div className="mt-5">
                      <div className="flex justify-between text-sm font-semibold mb-2">
                        <span>Cooking progress</span>
                        <span>
                          {stepIndex + 1} / {steps.length}
                        </span>
                      </div>

                      <div className="h-2 rounded-full bg-[#eee5d8] overflow-hidden">
                        <div
                          className="h-full bg-[#b51f2b] transition-all"
                          style={{
                            width: `${((stepIndex + 1) / Math.max(steps.length, 1)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 bg-[#fff9ef] border border-[#eadbc4] rounded-2xl p-6 min-h-[180px]">
                      <p className="text-xs font-bold text-[#b51f2b] uppercase tracking-widest">
                        Step {stepIndex + 1}
                      </p>

                      <p className="text-lg leading-8 mt-3">
                        {currentStep}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-5">
                      <button
                        onClick={previousStep}
                        disabled={stepIndex === 0}
                        className="rounded-full border border-[#d8c6ac] py-3 font-semibold disabled:opacity-40"
                      >
                        <ChevronLeft size={17} className="inline" /> Previous
                      </button>

                      <button
                        onClick={speakCurrentStep}
                        className="rounded-full bg-[#e9f2e9] text-[#174b35] py-3 font-semibold"
                      >
                        <Volume2 size={17} className="inline mr-1" /> Speak
                      </button>

                      <button
                        onClick={nextStep}
                        disabled={stepIndex >= steps.length - 1}
                        className="rounded-full bg-[#174b35] text-white py-3 font-semibold disabled:opacity-40"
                      >
                        Next <ChevronRight size={17} className="inline" />
                      </button>
                    </div>

                    {speaking && (
                      <button
                        onClick={stopSpeaking}
                        className="mt-3 text-sm text-[#b51f2b] font-semibold"
                      >
                        <VolumeX size={16} className="inline mr-1" />
                        Stop voice instructions
                      </button>
                    )}

                    {stepIndex === steps.length - 1 && (
                      <p className="mt-4 text-center text-[#17613f] font-bold">
                        🎉 You've reached the final step!
                      </p>
                    )}
                  </>
                )}
              </>
            )}
          </div>

          {/* COOKING TIMER */}

          <div className="mx-6 mb-6 bg-[#fff4e5] border border-[#eadbc4] rounded-2xl p-5">
            <div className="flex items-center gap-2 font-bold">
              <Clock size={20} className="text-[#b51f2b]" />
              Cooking Timer
            </div>

            <div className="text-center py-4">
              <p className="text-5xl font-bold font-mono tracking-wider">
                {formatTime(secondsLeft)}
              </p>

              <p className="text-sm text-[#776c60] mt-2">
                {timerMessage}
              </p>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-2">
              <input
                type="number"
                min="1"
                max="180"
                value={timerMinutes}
                onChange={event => setTimerMinutes(event.target.value)}
                disabled={timerRunning}
                className="w-24 rounded-xl border border-[#d8c6ac] bg-white px-3 py-2 text-center outline-none"
                aria-label="Timer minutes"
              />

              <span className="text-sm">minutes</span>

              <button
                onClick={startTimer}
                className="rounded-full bg-[#174b35] text-white px-5 py-2 font-semibold"
              >
                <Play size={15} className="inline mr-1" />
                {secondsLeft > 0 ? 'Resume' : 'Start'}
              </button>

              <button
                onClick={() => {
                  setTimerRunning(false)
                  setTimerMessage('Timer paused.')
                }}
                disabled={!timerRunning}
                className="rounded-full border border-[#d8c6ac] px-4 py-2 font-semibold disabled:opacity-40"
              >
                <Pause size={15} className="inline mr-1" /> Pause
              </button>

              <button
                onClick={resetTimer}
                className="rounded-full border border-[#d8c6ac] p-2"
                aria-label="Reset timer"
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </div>

          {/* AI COOKING ASSISTANT */}

          <div className="px-6 pb-6">
            <div className="flex items-center gap-2 font-bold text-lg">
              <MessageCircle size={21} className="text-[#174b35]" />
              Ask Your AI Chef
            </div>

            <p className="text-sm text-[#776c60] mt-1">
              Ask about ingredients, substitutions or the current cooking step.
            </p>

            <textarea
              value={question}
              onChange={event => setQuestion(event.target.value)}
              rows={3}
              placeholder="Example: Can I use oil instead of butter?"
              className="mt-4 w-full rounded-xl border border-[#d8c6ac] p-4 outline-none focus:border-[#174b35] resize-y"
            />

            <button
              onClick={askAssistant}
              disabled={assistantLoading}
              className="mt-3 w-full rounded-full bg-[#b51f2b] text-white py-3 font-bold disabled:opacity-60"
            >
              {assistantLoading ? (
                <>
                  <LoaderCircle size={18} className="inline mr-2 animate-spin" />
                  Thinking...
                </>
              ) : (
                <>
                  <Sparkles size={17} className="inline mr-2" />
                  Ask AI Chef
                </>
              )}
            </button>

            {assistantError && (
              <p className="mt-3 text-sm text-red-700">
                {assistantError}
              </p>
            )}

            {assistantAnswer && (
              <div className="mt-4 bg-[#f0f6ee] border border-[#d6e5d3] rounded-2xl p-5">
                <p className="font-bold text-[#174b35] mb-2">
                  AI Chef's Answer
                </p>

                <p className="whitespace-pre-wrap text-sm leading-7">
                  {assistantAnswer}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* IMAGE TO RECIPE */}

        <div className="bg-white border border-[#eadbc4] rounded-[30px] shadow-md overflow-hidden">
          <div className="bg-[#b51f2b] text-white p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
                <Camera size={26} />
              </div>

              <div>
                <p className="text-[#ffe0b4] text-xs font-bold tracking-widest">
                  SEE IT · COOK IT
                </p>

                <h3 className="font-serif text-2xl font-bold">
                  Image-to-Recipe AI
                </h3>
              </div>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[#776c60] text-sm leading-6">
              Upload a photo of your ingredients or a prepared dish. AI will
              analyze what it can see and suggest a recipe.
            </p>

            <label className="mt-5 flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d8c6ac] bg-[#fff9ef] p-5 text-center hover:border-[#174b35] transition">
              {imagePreview ? (
                <div className="relative w-full">
                  <img
                    src={imagePreview}
                    alt="Selected food"
                    className="mx-auto max-h-64 max-w-full rounded-xl object-contain"
                  />

                  <span className="absolute right-2 top-2 rounded-full bg-white p-2 shadow">
                    <X size={17} />
                  </span>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-[#e9f2e9] flex items-center justify-center">
                    <ImagePlus size={30} className="text-[#174b35]" />
                  </div>

                  <p className="font-bold mt-4">
                    Upload your food photo
                  </p>

                  <p className="text-xs text-[#776c60] mt-2">
                    JPG, PNG or WEBP · Maximum 8 MB
                  </p>
                </>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={event => handleImage(event.target.files?.[0])}
              />
            </label>

            {imagePreview && (
              <button
                onClick={removeImage}
                className="mt-3 text-sm font-semibold text-[#b51f2b]"
              >
                Remove image and choose another
              </button>
            )}

            <label className="block font-bold text-sm mt-5 mb-2">
              Additional instructions (optional)
            </label>

            <textarea
              value={extraNote}
              onChange={event => setExtraNote(event.target.value)}
              rows={2}
              placeholder="Example: Suggest a vegetarian dinner for 2 people."
              className="w-full rounded-xl border border-[#d8c6ac] p-4 outline-none focus:border-[#174b35] resize-y"
            />

            <button
              onClick={analyzeImage}
              disabled={imageLoading || !imageData}
              className="mt-4 w-full rounded-full bg-[#174b35] text-white py-4 font-bold hover:bg-[#103b29] disabled:opacity-50"
            >
              {imageLoading ? (
                <>
                  <LoaderCircle size={19} className="inline mr-2 animate-spin" />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <Sparkles size={18} className="inline mr-2" />
                  Analyze Image & Generate Recipe
                </>
              )}
            </button>

            {imageError && (
              <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                {imageError}
              </div>
            )}

            {imageResult && (
              <div className="mt-5 rounded-2xl border border-[#eadbc4] bg-[#fff9ef] p-5">
                <div className="flex items-center gap-2 text-[#174b35] font-bold mb-3">
                  <Sparkles size={19} />
                  Your Image-Based Recipe
                </div>

                <div className="whitespace-pre-wrap break-words text-sm leading-7 text-[#374438]">
                  {imageResult}
                </div>

                <button
                  onClick={saveImageRecipe}
                  disabled={imageSaved || saveLoading}
                  className="mt-5 rounded-full bg-[#b51f2b] px-5 py-3 font-bold text-white disabled:opacity-60"
                >
                  {saveLoading ? (
                    <>
                      <LoaderCircle size={16} className="inline mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : imageSaved ? (
                    '✓ Recipe Saved'
                  ) : (
                    <>
                      <Save size={16} className="inline mr-2" />
                      Save This Recipe
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AIKitchenTools
