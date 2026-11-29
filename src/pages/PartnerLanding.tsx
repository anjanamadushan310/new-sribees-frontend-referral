import { ArrowRight, ChartNoAxesCombined, CircleCheck, Mail, Share2, WalletCards } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';
import { landingCopy, type LandingLanguage } from './partnerLandingCopy';
import './PartnerLanding.css';

export default function PartnerLanding({ application = false }: { application?: boolean }) {
    const [params, setParams] = useSearchParams();
    const language: LandingLanguage = params.get('lang') === 'si' ? 'si' : 'en';
    const t = landingCopy[language];
    const locale = language === 'si' ? '?lang=si' : '';
    const [token, setToken] = useState(() => {
        if (!application) return '';
        const value = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '';
        return /^[\w-]{43}$/.test(value) ? value : '';
    });
    const [needsName] = useState(() => params.get('name') === '1');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [sent, setSent] = useState(false);
    const [complete, setComplete] = useState<'submitted' | 'already_pending'>();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<keyof typeof t>();
    const inFlight = useRef(false);

    useEffect(() => {
        if (!application || !window.location.hash) return;
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }, [application]);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (inFlight.current) return;
        if (token && password !== confirmation) {
            setError('mismatch');
            return;
        }
        inFlight.current = true;
        setPending(true);
        setError(undefined);
        try {
            if (token) {
                const result = await apiClient.post<{ data: { alreadyPending: boolean } }>('/partner/auth/application/submit', {
                    token, password, ...(needsName ? { full_name: fullName.trim() } : {}),
                });
                setPassword('');
                setConfirmation('');
                setToken('');
                setComplete(result.data.data.alreadyPending ? 'already_pending' : 'submitted');
            } else {
                await apiClient.post('/partner/auth/application/request', { email: email.trim(), language });
                setSent(true);
            }
        } catch (cause) {
            const response = (cause as { response?: { status?: number; data?: { detail?: unknown } } }).response;
            if (response?.status === 429) setError('rate');
            else if (token && response?.status === 409) setError('existing');
            else if (token && response?.data?.detail === 'Add your email and full name to My Account before applying.') setError('profile');
            else if (token && response?.status === 400) setError('expired');
            else setError('error');
        } finally {
            setPending(false);
            inFlight.current = false;
        }
    }

    function switchLanguage(next: LandingLanguage) {
        const copy = new URLSearchParams(params);
        if (next === 'en') copy.delete('lang');
        else copy.set('lang', next);
        setParams(copy, { replace: true });
    }

    function restart() {
        setToken('');
        setPassword('');
        setConfirmation('');
        setSent(false);
        setError(undefined);
    }

    const stepIcons = [Mail, Share2, WalletCards];
    return (
        <div className="partner-landing" lang={language}>
            <header className="pl-header">
                <Link className="pl-brand" to={`/${locale}`}>SRIBEES <span>Partner Portal</span></Link>
                <nav aria-label={language === 'si' ? 'භාෂාව සහ පිවිසුම' : 'Language and sign in'}>
                    <div className="pl-language">
                        <button type="button" aria-pressed={language === 'en'} onClick={() => switchLanguage('en')}>English</button>
                        <button type="button" aria-pressed={language === 'si'} onClick={() => switchLanguage('si')}>සිංහල</button>
                    </div>
                    <Link to="/login" className="pl-signin">{t.signIn}</Link>
                </nav>
            </header>
            {application ? (
                <main className="pl-application">
                    <Link to={`/${locale}`} className="pl-back">← {t.back}</Link>
                    <section className="pl-form-card">
                        <h1>{complete ? t.approvedStep : t.applyTitle}</h1>
                        {complete ? (
                            <><p role="status">{complete === 'already_pending' ? t.alreadyPending : t.approvedDetail}</p><Link to="/login" className="pl-primary">{t.signIn}</Link></>
                        ) : sent ? (
                            <><p role="status">{t.sent}</p><button className="pl-link" onClick={restart}>{t.change}</button></>
                        ) : (
                            <form onSubmit={submit}>
                                <p>{token ? t.passwordIntro : t.emailIntro}</p>
                                {token ? (
                                    <>
                                        {needsName && <label>{t.fullName}<input type="text" autoComplete="name" required maxLength={100} value={fullName} onChange={e => setFullName(e.target.value)} disabled={pending} /></label>}
                                        <label>{t.password}<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} disabled={pending} /></label>
                                        <small>{t.passwordHelp}</small>
                                        <label>{t.confirm}<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirmation} onChange={e => setConfirmation(e.target.value)} disabled={pending} /></label>
                                    </>
                                ) : (
                                    <label>{t.email}<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} disabled={pending} /></label>
                                )}
                                {error && <p className="pl-error" role="alert">{t[error]}</p>}
                                <button className="pl-primary" type="submit" disabled={pending}>
                                    {token ? (pending ? t.submitting : t.submit) : (pending ? t.sending : t.send)}
                                </button>
                                {token && error && <button type="button" className="pl-link" onClick={restart}>{t.retry}</button>}
                            </form>
                        )}
                    </section>
                </main>
            ) : (
                <main>
                    <section className="pl-hero">
                        <div className="pl-intro">
                            <p className="pl-eyebrow">{t.programme}</p>
                            <h1>{t.title}</h1>
                            <p className="pl-summary">{t.intro}</p>
                            <Link className="pl-primary" to={`/apply${locale}`}>{t.start}<ArrowRight size={19} aria-hidden="true" /></Link>
                        </div>
                        <div className="pl-illustration" aria-hidden="true">
                            <div className="pl-orbit pl-orbit-one" /><div className="pl-orbit pl-orbit-two" />
                            <div className="pl-illustration-center"><ChartNoAxesCombined size={88} strokeWidth={1.7} /></div>
                            <div className="pl-float pl-float-share"><Share2 size={30} /></div>
                            <div className="pl-float pl-float-wallet"><WalletCards size={34} /></div>
                            <div className="pl-float pl-float-check"><CircleCheck size={26} /></div>
                        </div>
                    </section>
                    <section className="pl-content">
                        <h2>{t.learn}</h2>
                        <ol className="pl-steps">
                            {t.steps.map(([title, body], index) => {
                                const Icon = stepIcons[index];
                                return <li key={title}><Icon size={24} aria-hidden="true" /><h3>{title}</h3><p>{body}</p></li>;
                            })}
                        </ol>
                        <h2>{t.faq}</h2>
                        {t.questions.map(([question, answer]) => (
                            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
                        ))}
                    </section>
                </main>
            )}
            <footer className="pl-footer"><span>Sribees Online</span><a href="mailto:support@sribeesonline.com">{t.support}</a></footer>
        </div>
    );
}
