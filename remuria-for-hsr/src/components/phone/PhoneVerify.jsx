import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { FaDiscord } from 'react-icons/fa';
import { BOUNCY } from './springs';
import './verify.css';

function CopyButton({ code }) {
  const [state, setState] = useState('ready'); // 'copied' | 'failed'
  useEffect(() => {
    if (state === 'ready') return;
    const timer = setTimeout(() => setState('ready'), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    try { // there is no clipboard on a page without https
      await navigator.clipboard.writeText(code);
      setState('copied');
    } catch {
      setState('failed');
    }
  }
  return <button type='button' className='ph-main pv-quiet' onClick={copy} aria-live='polite'>{state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Please type it over' : 'Copy code'}</button>;
}

// The Verify page on a phone. Validate.jsx holds the steps, this only shows them.
function PhoneVerify({ uid, loggedIn, linked, code, wait, verifying, generating, error, onGenerate, onVerify }) {
  if (!loggedIn) return (
    <div className='pv-page'>
      <div className='ph-tear'>
        <div><h2 className='ph-big'>Account Verification</h2><p>Log in with Discord to link your HSR UID to your account.</p></div>
        <div><a className='ph-main' href={`${import.meta.env.VITE_AUTH_API_URL}/oauth2/authorization/discord`}><span><FaDiscord size={20} />Login with Discord</span></a></div>
      </div>
    </div>
  );

  if (linked) return (
    <MotionConfig reducedMotion='user'>
      <div className='pv-page'>
        <div className='ph-tear'>
          <div className='pv-linked'>
            <motion.span className='pv-stamp' initial={{ scale: 2.4, rotate: 8, opacity: 0 }} animate={{ scale: 1, rotate: -7, opacity: 1 }} transition={BOUNCY}>VERIFIED</motion.span>
            <p>UID <b>{uid}</b> is linked to your account.</p>
          </div>
          <div><span className='ph-code pv-code-line' aria-hidden='true'>{uid}</span></div>
        </div>
      </div>
    </MotionConfig>
  );

  return (
    <MotionConfig reducedMotion='user'>
      <div className='pv-page'>
        <div className='ph-tear'>
          <div>
            <h2 className='ph-big'>Validate your HSR Account</h2>
            <p>Verifying ownership of UID <b>{uid}</b></p>
            <ol className='pv-steps'>
              <li>Get your code.</li>
              <li>Open Honkai: Star Rail and go to your profile.</li>
              <li>Edit your signature / bio and add the code anywhere, then save.</li>
              <li>Return here and tap <b>Verify</b>.</li>
            </ol>
          </div>
          <div>
            {code ? <span className='ph-code pv-code-line' aria-hidden='true'>{uid}</span>
              : <>{error && <p className='pv-error' role='alert'>{error}</p>}<button type='button' className='ph-main' disabled={generating} onClick={onGenerate}>{generating ? 'Generating…' : 'Generate Code'}</button></>}
          </div>
        </div>
        <AnimatePresence>
          {code && (
            <motion.div key={code} className='pv-loose' initial={{ y: -46, rotate: 0, opacity: 0 }} animate={{ y: 0, rotate: -1.5, opacity: 1 }} transition={BOUNCY}>
              <div className='pv-digits' role='img' aria-label={`Your code: ${code.split('').join(' ')}`}>
                {code.split('').map((digit, i) => <motion.b key={i} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...BOUNCY, delay: .12 + i * .04 }}>{digit}</motion.b>)}
              </div>
              {error && <p className='pv-error' role='alert'>{error}</p>}
              <div className='pv-two'>
                <CopyButton code={code} />
                <button type='button' className='ph-main' disabled={wait > 0 || verifying} onClick={onVerify}>{verifying ? 'Verifying…' : wait > 0 ? `Verify in ${wait}s` : 'Verify'}</button>
              </div>
              <button type='button' className='pv-again' disabled={generating} onClick={onGenerate}>{generating ? 'Generating…' : 'Get a new code'}</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default PhoneVerify;
