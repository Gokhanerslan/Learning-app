import { Check, RotateCcw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { inlineText } from '../components/RichText'
import { ProgressBar } from '../components/ui'
import type { Flashcard, MatchPair } from '../types'
import { percent, shuffle } from '../util'

type Finish = (correct: number, total: number) => void

export function Flashcards({ cards, onFinish }: { cards: Flashcard[]; onFinish: Finish }) {
  const [deck, setDeck] = useState(() => cards.map((_, i) => i))
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [again, setAgain] = useState<number[]>([])
  const [firstTry, setFirstTry] = useState<Set<number> | null>(new Set())
  const [knownFirst, setKnownFirst] = useState(0)

  if (pos >= deck.length) {
    if (again.length > 0) {
      return (
        <div className="card result">
          <p><b>{again.length}</b> kartı tekrar etmeniz gerekiyor.</p>
          <button className="btn" onClick={() => {
            setDeck(shuffle(again)); setAgain([]); setPos(0); setFlipped(false); setFirstTry(null)
          }}>
            <RotateCcw size={18} /> Bilinmeyenleri tekrar et
          </button>
        </div>
      )
    }
    return (
      <div className="card result">
        <div className="score">{percent(knownFirst, cards.length)}%</div>
        <p>Tüm kartları tamamladınız. İlk denemede bildikleriniz: <b>{knownFirst}</b> / {cards.length}</p>
        <button className="btn" onClick={() => {
          setDeck(shuffle(cards.map((_, i) => i))); setPos(0); setAgain([]); setFirstTry(new Set()); setKnownFirst(0); setFlipped(false)
        }}>
          <RotateCcw size={18} /> Karıştır ve baştan başla
        </button>
      </div>
    )
  }

  const card = cards[deck[pos]]
  const answer = (known: boolean) => {
    const idx = deck[pos]
    let kf = knownFirst
    if (firstTry && known) { kf++; setKnownFirst(kf); firstTry.add(idx) }
    const nextAgain = known ? again : [...again, idx]
    if (!known) setAgain(nextAgain)
    if (pos + 1 >= deck.length && firstTry) onFinish(kf, cards.length)
    setPos(pos + 1)
    setFlipped(false)
  }

  return (
    <div className="flash">
      <div className="quiz-top">
        <span className="muted small">Kart {pos + 1} / {deck.length}{!firstTry && ' · tekrar turu'}</span>
        <ProgressBar value={pos} max={deck.length} />
      </div>
      <button className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
        <div className="face front"><span className="muted small">Kavram</span><p>{inlineText(card.front)}</p><span className="muted small">Çevirmek için dokunun</span></div>
        <div className="face back"><span className="muted small">Açıklama</span><p>{inlineText(card.back)}</p></div>
      </button>
      {flipped ? (
        <div className="row gap">
          <button className="btn bad grow" onClick={() => answer(false)}><X size={18} /> Tekrar et</button>
          <button className="btn ok grow" onClick={() => answer(true)}><Check size={18} /> Biliyorum</button>
        </div>
      ) : (
        <button className="btn wide ghost" onClick={() => setFlipped(true)}>Cevabı göster</button>
      )}
    </div>
  )
}

const ROUND_SIZE = 6

export function Matching({ pairs, onFinish }: { pairs: MatchPair[]; onFinish: Finish }) {
  const rounds = useMemo(() => {
    const s = shuffle(pairs.map((_, i) => i))
    const out: number[][] = []
    for (let i = 0; i < s.length; i += ROUND_SIZE) out.push(s.slice(i, i + ROUND_SIZE))
    return out
  }, [pairs])
  const [round, setRound] = useState(0)
  const [rightOrder, setRightOrder] = useState(() => shuffle(rounds[0]))
  const [selLeft, setSelLeft] = useState<number | null>(null)
  const [matched, setMatched] = useState<Set<number>>(new Set())
  const [wrongFlash, setWrongFlash] = useState<number | null>(null)
  const [missed, setMissed] = useState<Set<number>>(new Set())
  const [done, setDone] = useState(false)

  if (done) {
    const correct = pairs.length - missed.size
    return (
      <div className="card result">
        <div className="score">{percent(correct, pairs.length)}%</div>
        <p>{pairs.length} eşleştirmenin <b>{correct}</b> tanesini ilk denemede doğru yaptınız.</p>
        <button className="btn" onClick={() => {
          setRound(0); setRightOrder(shuffle(rounds[0])); setMatched(new Set()); setMissed(new Set()); setDone(false)
        }}>
          <RotateCcw size={18} /> Tekrar oyna
        </button>
      </div>
    )
  }

  const current = rounds[round]
  const pickRight = (idx: number) => {
    if (selLeft === null || matched.has(idx)) return
    if (idx === selLeft) {
      const m = new Set(matched).add(idx)
      setMatched(m)
      setSelLeft(null)
      if (current.every((i) => m.has(i))) {
        setTimeout(() => {
          if (round + 1 < rounds.length) {
            setRound(round + 1); setRightOrder(shuffle(rounds[round + 1]))
          } else {
            setDone(true); onFinish(pairs.length - missed.size, pairs.length)
          }
        }, 500)
      }
    } else {
      setMissed(new Set(missed).add(selLeft))
      setWrongFlash(idx)
      setTimeout(() => setWrongFlash(null), 500)
    }
  }

  return (
    <div>
      {rounds.length > 1 && <p className="muted small">Tur {round + 1} / {rounds.length}</p>}
      <p className="muted small">Soldan bir kavram seçin, sonra sağdaki karşılığına dokunun.</p>
      <div className="match">
        <div className="col">
          {current.map((i) => (
            <button
              key={i}
              className={`choice ${matched.has(i) ? 'correct' : selLeft === i ? 'selected' : ''}`}
              disabled={matched.has(i)}
              onClick={() => setSelLeft(i)}
            >
              {inlineText(pairs[i].left)}
            </button>
          ))}
        </div>
        <div className="col">
          {rightOrder.map((i) => (
            <button
              key={i}
              className={`choice ${matched.has(i) ? 'correct' : wrongFlash === i ? 'wrong' : ''}`}
              disabled={matched.has(i)}
              onClick={() => pickRight(i)}
            >
              {inlineText(pairs[i].right)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
