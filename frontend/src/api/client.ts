import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 60000,
})

export interface ASRSegment {
  start_ms: number
  end_ms: number
  text: string
  confidence: number
}

export interface ASRResult {
  text: string
  segments: ASRSegment[]
  confidence: number
}

export interface PauseEvent {
  start_s: number
  end_s: number
  duration_s: number
  is_natural: boolean
}

export interface FillerWord {
  word: string
  count: number
  positions: number[]
  ratio: number
}

export interface AcousticFeatures {
  speech_rate_wpm: number
  speech_rate_per_second: number
  pauses: PauseEvent[]
  total_pause_ratio: number
  avg_pause_duration: number
  pitch_mean: number
  pitch_std: number
  pitch_range: number
  pitch_contour: number[]
  energy_mean: number
  energy_std: number
  energy_contour: number[]
  volume_sudden_changes: number
  duration_s: number
  voicing_ratio: number
}

export interface AnswerStructure {
  star_score: number
  has_situation: boolean
  has_task: boolean
  has_action: boolean
  has_result: boolean
  paragraph_count: number
}

export interface NLPFeatures {
  filler_words: FillerWord[]
  filler_ratio: number
  keyword_hits: string[]
  keyword_misses: string[]
  keyword_score: number
  structure: AnswerStructure | null
  total_chars: number
  avg_sentence_length: number
  repetition_count: number
}

export interface AnalysisResult {
  speed_score: number
  pause_score: number
  filler_score: number
  pitch_score: number
  energy_score: number
  structure_score: number | null
  keyword_score: number | null
  confidence_score: number
  overall_score: number
  acoustic: AcousticFeatures
  nlp: NLPFeatures
  transcript: string
  suggestions: string[]
}

export interface JobProgress {
  asr: string
  acoustic: string
  nlp: string
  scoring: string
}

export interface JobResponse {
  job_id: string
  status: 'processing' | 'completed' | 'failed'
  progress?: JobProgress
  result?: AnalysisResult
  error?: string
  estimated_seconds?: number
}

export interface KeywordPreset {
  job_title: string
  keywords: string[]
}

export async function submitAnalysis(
  audio: Blob,
  mode: 'speech' | 'interview',
  jobTitle?: string,
  targetKeywords?: string[]
): Promise<JobResponse> {
  const formData = new FormData()
  formData.append('audio', audio, 'recording.webm')
  formData.append('mode', mode)
  if (jobTitle) formData.append('job_title', jobTitle)
  if (targetKeywords) formData.append('target_keywords', targetKeywords.join(','))

  const response = await apiClient.post('/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export async function getJobStatus(jobId: string): Promise<JobResponse> {
  const response = await apiClient.get(`/jobs/${jobId}`)
  return response.data
}

export async function getKeywordPresets(): Promise<KeywordPreset[]> {
  const response = await apiClient.get('/presets/keywords')
  return response.data
}
