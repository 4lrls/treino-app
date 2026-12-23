let a: AudioContext | undefined
/** O iPhone só libera som depois de um toque: chame dentro do clique. */
export function prepararSom() { try { a ??= new AudioContext(); if (a.state !== 'running') a.resume() } catch { /* sem som */ } }
export function bip(vezes = 1, tom = 660) {
  navigator.vibrate?.(Array.from({ length: vezes * 2 - 1 }, (_, i) => (i % 2 ? 120 : 280)))
  if (!a) return
  for (let i = 0; i < vezes; i++) {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.35
    g.gain.value = 0.2; o.frequency.value = tom; o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.22)
  }
}
