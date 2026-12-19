import { useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { SAMPLE_PHRASES } from './hindi.js'
import { ArtisanTab } from './ArtisanTab.jsx'
import { StudyTab } from './StudyTab.jsx'
import './d25.css'
import './hks.css'

const STEPS = ['Speak a product', 'Preview listing', 'Explore the study', 'Read drivers']

export default function HastkalaDemo() {
  const [tab, setTab] = useState('app')
  const [transcript, setTranscript] = useState('')
  const [step, setStep] = useState(-1)
  const onStep = (s) => setStep((x) => Math.max(x, s))

  const sample = () => { setTab('app'); setTranscript(SAMPLE_PHRASES[0]); onStep(1) }

  return (
    <div className="d25 hks">
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: list a Madhubani painting by voice phrase</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>
      <div className="d25-seg hks-tabs" role="tablist" aria-label="Demo part">
        <button type="button" role="tab" aria-selected={tab === 'app'} aria-pressed={tab === 'app'} onClick={() => setTab('app')}>Artisan app</button>
        <button type="button" role="tab" aria-selected={tab === 'study'} aria-pressed={tab === 'study'} onClick={() => { setTab('study'); onStep(2) }}>Study explorer</button>
      </div>
      <div className="d25-fade" key={tab} role="tabpanel">
        {tab === 'app' ? <ArtisanTab transcript={transcript} setTranscript={setTranscript} onStep={onStep} /> : <StudyTab onStep={onStep} />}
      </div>
      <WhatHappened items={[
        { title: 'Speak a product.', body: 'The browser’s Web Speech API listens in Hindi where it is supported; otherwise you type or pick a phrase. Everything after the transcript runs in your browser.' },
        { title: 'Preview listing.', body: 'A rule-based parser finds the product and material from a Hindi word list and reads prices and quantities from compositional Hindi numbers, so “बारह सौ पचास” becomes 1,250 and “साढ़े तीन सौ” becomes 350. The listing card updates live.' },
        { title: 'Explore the study.', body: 'Synthetic respondents are generated with known weights, split into train and test, standardised, and fitted with logistic regression by gradient descent.' },
        { title: 'Read drivers.', body: 'Permutation importance shuffles one input at a time and measures the drop in test AUC. With the “attitudes” generator the attitude scales dominate; with the other, demographics do, showing the method recovers whatever the data holds.' },
      ]} />
    </div>
  )
}
