import React from 'react';

function OptionRow({ label, selected, multi, onToggle }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      type="button"
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={selected}
      onClick={onToggle}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px',
        border: `1px solid ${selected ? 'var(--sky-500)' : (hover ? 'var(--border-strong)' : 'var(--border-default)')}`,
        borderRadius: 'var(--radius-full)', cursor: 'pointer',
        background: selected ? (multi ? 'var(--sky-100)' : 'var(--sky-50)') : 'var(--bg-surface)',
        color: selected ? 'var(--sky-600)' : 'var(--text-secondary)',
        fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, whiteSpace: 'nowrap',
        transition: 'background var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard)'
      }}
    >
      {multi
        ? <span style={{
            width: 14, height: 14, flex: 'none', boxSizing: 'border-box', borderRadius: 3,
            border: `1px solid ${selected ? 'var(--sky-500)' : 'var(--border-strong)'}`,
            background: selected ? 'var(--sky-500)' : 'var(--bg-surface)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {selected && <span style={{ width: 9, height: 9, background: 'var(--text-on-accent)', WebkitMaskImage: 'url(https://unpkg.com/lucide-static@latest/icons/check.svg)', maskImage: 'url(https://unpkg.com/lucide-static@latest/icons/check.svg)', WebkitMaskSize: 'contain', maskSize: 'contain' }} />}
          </span>
        : selected && <span style={{ width: 12, height: 12, flex: 'none', background: 'var(--sky-600)', WebkitMaskImage: 'url(https://unpkg.com/lucide-static@latest/icons/check.svg)', maskImage: 'url(https://unpkg.com/lucide-static@latest/icons/check.svg)', WebkitMaskSize: 'contain', maskSize: 'contain' }} />}
      {label}
    </button>
  );
}

function Question({ question, value, onChange }) {
  const { id, title, subtitle, multi = false, options = [], allowOther = false } = question;
  const selected = multi ? (value?.choices || []) : value?.choice;
  const otherText = value?.other ?? '';
  const otherSelected = multi ? selected.includes('__other__') : selected === '__other__';

  const toggle = opt => {
    if (multi) {
      const cur = value?.choices || [];
      const next = cur.includes(opt) ? cur.filter(o => o !== opt) : [...cur, opt];
      onChange({ ...value, choices: next });
    } else {
      onChange({ ...value, choice: opt });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</div>
        {subtitle && <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--slate-400)', marginTop: 2 }}>{subtitle}</div>}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {options.map(opt => (
          <OptionRow key={opt} label={opt} multi={multi} selected={multi ? selected.includes(opt) : selected === opt} onToggle={() => toggle(opt)} />
        ))}
        {allowOther && <OptionRow label="Other" multi={multi} selected={otherSelected} onToggle={() => toggle('__other__')} />}
      </div>
      {allowOther && otherSelected && (
        <input
          type="text" value={otherText} placeholder="Type your answer"
          onChange={e => onChange({ ...value, other: e.target.value })}
          style={{
            fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)',
            border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: '9px 12px',
            outline: 'none', width: '100%', boxSizing: 'border-box'
          }}
          onFocus={e => e.currentTarget.style.borderColor = 'var(--focus-ring)'}
          onBlur={e => e.currentTarget.style.borderColor = 'var(--border-default)'}
        />
      )}
    </div>
  );
}

function Dots({ count, current }) {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} style={{
          width: i === current ? 16 : 6, height: 6, borderRadius: 'var(--radius-full)',
          background: i === current ? 'var(--sky-600)' : (i < current ? 'var(--sky-300)' : 'var(--border-default)'),
          transition: 'width var(--duration-fast) var(--ease-standard), background var(--duration-fast) var(--ease-standard)'
        }} />
      ))}
    </div>
  );
}

export function ClarifyingQuestions({ intro, questions = [], onSubmit, submitLabel = 'Continue', mode = 'all' }) {
  const [answers, setAnswers] = React.useState({});
  const [submitted, setSubmitted] = React.useState(false);
  const [step, setStep] = React.useState(0);
  const stepped = mode === 'stepped';

  const isAnswered = q => {
    const v = answers[q.id];
    if (!v) return false;
    if (q.multi) return (v.choices || []).length > 0;
    return !!v.choice;
  };
  const allAnswered = questions.every(isAnswered);
  const currentQuestion = questions[step];
  const currentAnswered = currentQuestion ? isAnswered(currentQuestion) : true;
  const isLastStep = step === questions.length - 1;

  const buildResult = () => questions.map(q => {
    const v = answers[q.id] || {};
    const resolve = c => (c === '__other__' ? (v.other || 'Other') : c);
    return { id: q.id, answer: q.multi ? (v.choices || []).map(resolve) : resolve(v.choice) };
  });

  const handleSubmit = () => {
    setSubmitted(true);
    if (!allAnswered) return;
    onSubmit && onSubmit(buildResult());
  };

  const handleNext = () => {
    if (!currentAnswered) return;
    if (isLastStep) { onSubmit && onSubmit(buildResult()); return; }
    setStep(s => s + 1);
  };

  return (
    <div style={{
      width: '100%', background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', padding: 'var(--space-4)',
      display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', boxSizing: 'border-box'
    }}>
      {stepped ? (
        <React.Fragment>
          <Question key={currentQuestion.id} question={currentQuestion} value={answers[currentQuestion.id]} onChange={v => setAnswers(a => ({ ...a, [currentQuestion.id]: v }))} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
            <Dots count={questions.length} current={step} />
            <div style={{ display: 'flex', gap: 8 }}>
              {step > 0 && (
                <button
                  onClick={() => setStep(s => s - 1)}
                  style={{
                    fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)',
                    padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-default)', background: 'var(--bg-surface)', color: 'var(--text-secondary)', cursor: 'pointer'
                  }}
                >Back</button>
              )}
              <button
                onClick={handleNext}
                style={{
                  fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)',
                  padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-full)', border: '1px solid transparent',
                  background: 'var(--bg-accent)', color: 'var(--text-on-accent)', cursor: 'pointer',
                  transition: 'background var(--duration-fast) var(--ease-standard)'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-accent-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-accent)'}
              >{isLastStep ? submitLabel : 'Next'}</button>
            </div>
          </div>
        </React.Fragment>
      ) : (
        <React.Fragment>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            {questions.map(q => (
              <Question key={q.id} question={q} value={answers[q.id]} onChange={v => setAnswers(a => ({ ...a, [q.id]: v }))} />
            ))}
          </div>
          {submitted && !allAnswered && (
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--status-danger)' }}>Answer every question to continue.</div>
          )}
          <button
            onClick={handleSubmit}
            style={{
              alignSelf: 'flex-start', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 'var(--text-base)',
              padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-full)', border: '1px solid transparent',
              background: 'var(--bg-accent)', color: 'var(--text-on-accent)', cursor: 'pointer',
              transition: 'background var(--duration-fast) var(--ease-standard)'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-accent)'}
          >{submitLabel}</button>
        </React.Fragment>
      )}
    </div>
  );
}
