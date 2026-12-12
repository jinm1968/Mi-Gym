import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import { useState, useRef, useEffect } from 'react'
import Icon from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'

function RegisterSheet({ close }) {
  const { setUser } = useStore()
  const [name, setName] = useState('')
  const ref = useRef(null)
  useEffect(() => { setTimeout(() => ref.current?.focus(), 250) }, [])

  const go = () => {
    const n = name.trim()
    if (!n) { useUI.getState().toast(t('Enter a name')); return }
    const u = { id: 'local_' + Date.now(), name: n }
    setUser(u)
    close()
    useUI.getState().toast(t('Welcome, {0}', u.name))
  }

  return <>
    <h3>{t('Create your profile')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>{t('Pick a name, then confirm with your device.')}</div>
    <input
      ref={ref}
      className="input"
      placeholder={t('Your name')}
      maxLength={40}
      value={name}
      onChange={e => setName(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter') go() }}
    />
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={go}>{t('Save')}</Button>
  </>
}

export default function Login() {
  const { setGuest } = useStore()
  const head = <>
    <div style={{ fontSize: 54, display: 'flex', justifyContent: 'center', color: 'var(--acc)' }}><Icon name="dumbbell" /></div>
    <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-.028em', margin: '10px 0 4px' }}>GymMax</h1>
  </>
  const wrap = { display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }

  return (
    <div className="narrow" style={wrap}>
      {head}
      <div className="muted" style={{ marginBottom: 34 }}>{t('Your workouts. Your weights. Your profile.')}</div>
      <Button variant="primary" icon="sparkles" onClick={() => useUI.getState().openSheet(close => <RegisterSheet close={close} />)}>{t('Create new profile')}</Button>
      <div style={{ height: 10 }} />
      <Button variant="ghost" className="dim" onClick={() => setGuest(true)}>{t('Continue without account')}</Button>
      <div className="dim small" style={{ marginTop: 26, lineHeight: 1.5 }}>
        {t('Guest data stays on this device — export a backup now and then!')}
      </div>
    </div>
  )
}
