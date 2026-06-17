class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.targetSampleRate = 16000
    this.bufferSize = 8000
    this.buffer = new Float32Array(this.bufferSize)
    this.bufferIndex = 0
    this.resampleAccumulator = 0
  }

  process(inputs) {
    const input = inputs[0]
    if (!input || !input[0]) return true

    const channelData = input[0]
    const ratio = sampleRate / this.targetSampleRate
    let acc = this.resampleAccumulator

    for (let i = 0; i < channelData.length; i++) {
      acc += 1
      while (acc >= ratio) {
        acc -= ratio
        const frac = acc / ratio
        const prev = i > 0 ? channelData[i - 1] : channelData[i]
        this.buffer[this.bufferIndex++] = prev + (channelData[i] - prev) * (1 - frac)
        if (this.bufferIndex >= this.bufferSize) this._send()
      }
    }
    this.resampleAccumulator = acc
    return true
  }

  _send() {
    if (this.bufferIndex === 0) return
    const pcm = new Int16Array(this.bufferIndex)
    for (let i = 0; i < this.bufferIndex; i++) {
      const s = Math.max(-1, Math.min(1, this.buffer[i]))
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff
    }
    this.port.postMessage(pcm.buffer, [pcm.buffer])
    this.buffer = new Float32Array(this.bufferSize)
    this.bufferIndex = 0
  }
}

registerProcessor('audio-processor', AudioProcessor)
