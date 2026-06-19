import axios from 'axios'

const api = axios.create({ baseURL: '/api/v1', timeout: 60000 })

export interface PauseEvent { start_s: number; end_s: number; duration_s: number; is_natural: boolean }
export interface FillerWord { word: string; count: number; positions: number[]; ratio: number }
export interface AcousticFeatures {
  speech_rate_wpm: number; speech_rate_per_second: number; pauses: PauseEvent[]; total_pause_ratio: number
  avg_pause_duration: number; pitch_mean: number; pitch_std: number; pitch_range: number; pitch_contour: number[]
  energy_mean: number; energy_std: number; energy_contour: number[]; volume_sudden_changes: number
  duration_s: number; voicing_ratio: number
}
export interface AnswerStructure { star_score: number; has_situation: boolean; has_task: boolean; has_action: boolean; has_result: boolean; paragraph_count: number }
export interface NLPFeatures {
  filler_words: FillerWord[]; filler_ratio: number; keyword_hits: string[]; keyword_misses: string[]
  keyword_score: number; structure: AnswerStructure | null; total_chars: number; avg_sentence_length: number; repetition_count: number
}
export interface LLMEvaluation {
  structure_score: number; keyword_score: number; content_score: number
  confidence_score: number; suggestions: string[]
}
export interface AnalysisResult {
  speed_score: number; pause_score: number; filler_score: number; pitch_score: number; energy_score: number
  structure_score: number | null; keyword_score: number | null; content_score: number | null; confidence_score: number
  overall_score: number; acoustic: AcousticFeatures; nlp: NLPFeatures; transcript: string
  llm_evaluation: LLMEvaluation | null; suggestions: string[]
}
export interface JobProgress { asr: string; acoustic: string; nlp: string; llm: string; scoring: string }
export interface JobResponse { job_id: string; status: 'processing' | 'completed' | 'failed'; progress?: JobProgress; result?: AnalysisResult; error?: string }
export interface KeywordPreset { job_title: string; keywords: string[] }

export async function submitAnalysis(audio: Blob, mode: 'speech' | 'interview', jobTitle?: string, keywords?: string[]) {
  const fd = new FormData()
  fd.append('audio', audio, 'recording.webm')
  fd.append('mode', mode)
  if (jobTitle) fd.append('job_title', jobTitle)
  if (keywords) fd.append('target_keywords', keywords.join(','))
  const { data } = await api.post<JobResponse>('/analyze', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data
}

export async function getJobStatus(jobId: string) {
  const { data } = await api.get<JobResponse>(`/jobs/${jobId}`)
  return data
}

export async function getKeywordPresets() {
  const { data } = await api.get<KeywordPreset[]>('/presets/keywords')
  return data
}
