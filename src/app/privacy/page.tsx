'use client'

import Link from 'next/link'

const LAST_UPDATED = 'February 24, 2026'

export default function PrivacyPage() {
    return (
        <main className="min-h-screen relative overflow-hidden">
            {/* Background */}
            <div className="fixed inset-0 bg-gradient-bg" />

            {/* Glowing orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute w-[500px] h-[500px] rounded-full bg-orb-purple animate-pulse-glow"
                    style={{ top: '-10%', left: '-10%', opacity: 0.2 }}
                />
                <div
                    className="absolute w-[400px] h-[400px] rounded-full bg-orb-blue animate-pulse-glow"
                    style={{ bottom: '20%', right: '-5%', opacity: 0.15, animationDelay: '3s' }}
                />
            </div>

            {/* Content */}
            <div className="relative z-10">
                {/* Nav */}
                <nav className="fixed top-0 left-0 right-0 z-50 nav-glass">
                    <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="logo-container transition-transform group-hover:scale-110">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <span className="font-display font-bold text-xl text-white">Docmaid</span>
                        </Link>
                        <Link
                            href="/"
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-theme-text-secondary hover:text-white transition-all duration-300 hover:bg-white/10"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to home
                        </Link>
                    </div>
                </nav>

                {/* Content */}
                <div className="max-w-3xl mx-auto px-6 pt-32 pb-24">
                    <div className="mb-10 animate-fade-in-up">
                        <span className="badge-primary mb-4">Legal</span>
                        <h1 className="font-display text-4xl font-bold text-white mb-3">Privacy Policy</h1>
                        <p className="text-theme-text-subtle text-sm">Last updated: {LAST_UPDATED}</p>
                    </div>

                    <div
                        className="glass-card rounded-3xl p-8 space-y-10 animate-fade-in-up"
                        style={{ animationDelay: '100ms' }}
                    >
                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">1. Overview</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                Docmaid (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is a web application that converts Markdown documents into
                                formatted Google Docs. We are committed to protecting your privacy. This Privacy Policy
                                explains what information we collect, how we use it, and your rights regarding that information.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">2. Information We Collect</h2>
                            <p className="text-theme-text-secondary leading-relaxed">When you sign in with Google, we receive the following data from Google&apos;s OAuth service:</p>
                            <ul className="list-disc pl-6 mt-3 space-y-2 text-theme-text-secondary">
                                <li><strong className="text-white">Google Account Email</strong> — used to identify your account and communicate with you.</li>
                                <li><strong className="text-white">Display Name &amp; Profile Picture</strong> — displayed in the app UI.</li>
                                <li><strong className="text-white">OAuth Access Token &amp; Refresh Token</strong> — stored securely in our database to allow
                                    Docmaid to create and write to Google Docs on your behalf without requiring you to re-authenticate every session.</li>
                            </ul>
                            <p className="mt-4 text-theme-text-secondary leading-relaxed">
                                We do <strong className="text-white">not</strong> store the Markdown content you paste into Docmaid. Your documents
                                are created directly in your Google Drive via the Google Docs API and are never written to our servers.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">3. How We Use Your Information</h2>
                            <ul className="list-disc pl-6 space-y-2 text-theme-text-secondary">
                                <li>To authenticate you via Google OAuth and maintain your session.</li>
                                <li>To create Google Docs in your Google Drive using the Google Docs API
                                    (<code className="text-sm px-1.5 py-0.5 rounded text-theme-purple-light" style={{ background: 'var(--bg-glass)' }}>auth/documents</code> scope).</li>
                                <li>To access and manage the Drive files created by Docmaid
                                    (<code className="text-sm px-1.5 py-0.5 rounded text-theme-purple-light" style={{ background: 'var(--bg-glass)' }}>auth/drive.file</code> scope — limited to files our app creates).</li>
                                <li>To improve the application through anonymized analytics (if Google Analytics is enabled).</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">4. Google API Scopes</h2>
                            <p className="text-theme-text-secondary leading-relaxed mb-4">Docmaid uses the following Google OAuth scopes:</p>
                            <div className="glass-card rounded-xl overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead style={{ background: 'var(--bg-glass)' }}>
                                        <tr>
                                            <th className="text-left px-4 py-3 font-semibold text-theme-text-secondary">Scope</th>
                                            <th className="text-left px-4 py-3 font-semibold text-theme-text-secondary">Purpose</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                            <td className="px-4 py-3 font-mono text-xs text-theme-purple-light">openid, email, profile</td>
                                            <td className="px-4 py-3 text-theme-text-muted">Basic identity for sign-in</td>
                                        </tr>
                                        <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                            <td className="px-4 py-3 font-mono text-xs text-theme-purple-light">auth/documents</td>
                                            <td className="px-4 py-3 text-theme-text-muted">Create and format new Google Docs from your Markdown</td>
                                        </tr>
                                        <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                            <td className="px-4 py-3 font-mono text-xs text-theme-purple-light">auth/drive.file</td>
                                            <td className="px-4 py-3 text-theme-text-muted">Access only the Drive files that Docmaid creates (not your entire Drive)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <p className="mt-4 text-sm text-theme-text-muted">
                                We request the minimum scopes necessary. The <code className="px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-glass)' }}>drive.file</code> scope
                                only grants access to files created by Docmaid — we cannot read or modify any other files in your Google Drive.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">5. Data Storage &amp; Security</h2>
                            <ul className="list-disc pl-6 space-y-2 text-theme-text-secondary">
                                <li>Account information and OAuth tokens are stored in a secure PostgreSQL database (Neon).</li>
                                <li>All data is transmitted over HTTPS/TLS.</li>
                                <li>We do not sell, rent, or share your personal information with third parties except as required by law.</li>
                                <li>OAuth tokens are encrypted at rest and are only used to make Google API calls on your behalf.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">6. Data Retention</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                We retain your account data and OAuth tokens for as long as you have an active account.
                                If you wish to delete your data, you can:
                            </p>
                            <ul className="list-disc pl-6 mt-3 space-y-2 text-theme-text-secondary">
                                <li>Revoke Docmaid&apos;s access at any time via your <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" className="link-blue">Google Account permissions page</a>.</li>
                                <li>Contact us at the email below to request full data deletion from our database.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">7. Third-Party Services</h2>
                            <ul className="list-disc pl-6 space-y-2 text-theme-text-secondary">
                                <li><strong className="text-white">Google APIs</strong> — for authentication and document creation. Subject to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="link-blue">Google&apos;s Privacy Policy</a>.</li>
                                <li><strong className="text-white">Neon</strong> — serverless PostgreSQL for data storage. Subject to <a href="https://neon.tech/privacy-policy" target="_blank" rel="noopener noreferrer" className="link-blue">Neon&apos;s Privacy Policy</a>.</li>
                                <li><strong className="text-white">Google Analytics</strong> (optional) — anonymized usage analytics if configured.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">8. Children&apos;s Privacy</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                Docmaid is not directed at children under the age of 13. We do not knowingly collect personal
                                information from children under 13.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">9. Changes to This Policy</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                We may update this Privacy Policy from time to time. Changes will be posted on this page with
                                an updated &quot;Last updated&quot; date. Continued use of Docmaid after changes constitutes acceptance
                                of the revised policy.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">10. Contact Us</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                If you have questions about this Privacy Policy or wish to request data deletion, please contact us at:
                            </p>
                            <div className="mt-4 p-6 rounded-xl glass-card">
                                <p className="font-semibold text-white">Docmaid</p>
                                <p className="text-theme-text-muted mt-1">Email: <a href="mailto:contact.docmaid@gmail.com" className="link-blue">contact.docmaid@gmail.com</a></p>
                            </div>
                        </section>
                    </div>
                </div>

                {/* Footer */}
                <footer className="py-8 px-6 nav-glass" style={{ borderTop: '1px solid var(--border-light)', borderBottom: 'none' }}>
                    <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="logo-container-sm">
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <span className="font-display font-semibold text-white">Docmaid</span>
                        </div>
                        <div className="flex gap-6 text-sm">
                            <Link href="/privacy" className="text-theme-text-subtle hover:text-white transition-colors">Privacy Policy</Link>
                            <Link href="/terms" className="text-theme-text-subtle hover:text-white transition-colors">Terms of Service</Link>
                        </div>
                    </div>
                </footer>
            </div>
        </main>
    )
}
