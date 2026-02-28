'use client'

import Link from 'next/link'

const LAST_UPDATED = 'February 24, 2026'

export default function TermsPage() {
    return (
        <main className="min-h-screen relative overflow-hidden">
            {/* Background */}
            <div className="fixed inset-0 bg-gradient-bg" />

            {/* Glowing orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute w-[500px] h-[500px] rounded-full bg-orb-purple animate-pulse-glow"
                    style={{ top: '-10%', right: '-10%', opacity: 0.2 }}
                />
                <div
                    className="absolute w-[400px] h-[400px] rounded-full bg-orb-blue animate-pulse-glow"
                    style={{ bottom: '10%', left: '-5%', opacity: 0.15, animationDelay: '3s' }}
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
                        <h1 className="font-display text-4xl font-bold text-white mb-3">Terms of Service</h1>
                        <p className="text-theme-text-subtle text-sm">Last updated: {LAST_UPDATED}</p>
                    </div>

                    <div
                        className="glass-card rounded-3xl p-8 space-y-10 animate-fade-in-up"
                        style={{ animationDelay: '100ms' }}
                    >
                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">1. Acceptance of Terms</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                By accessing or using Docmaid (&quot;the Service&quot;), you agree to be bound by these Terms of
                                Service (&quot;Terms&quot;). If you do not agree to these Terms, please do not use the Service.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">2. Description of Service</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                Docmaid is a web application that converts Markdown documents — including text, tables, code blocks,
                                and Mermaid diagrams — into formatted Google Docs stored in your Google Drive. The Service uses
                                the Google Docs API and Google Drive API on your behalf after you authenticate with Google OAuth.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">3. Eligibility</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                You must be at least 13 years old (or the minimum age required in your country) to use the
                                Service. By using the Service, you represent that you meet this requirement.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">4. Your Google Account</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                In order to use Docmaid, you must sign in with a Google account. You grant Docmaid permission
                                to access the following Google services on your behalf:
                            </p>
                            <ul className="list-disc pl-6 mt-3 space-y-2 text-theme-text-secondary">
                                <li>
                                    <strong className="text-white">Google Docs</strong> — to create and format new documents from your Markdown input.
                                </li>
                                <li>
                                    <strong className="text-white">Google Drive (drive.file)</strong> — to access only the files created by Docmaid.
                                    We do not access any other files in your Google Drive.
                                </li>
                            </ul>
                            <p className="mt-4 text-theme-text-secondary">
                                You can revoke this access at any time via your{' '}
                                <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" className="link-blue">
                                    Google Account permissions page
                                </a>.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">5. Acceptable Use</h2>
                            <p className="text-theme-text-secondary leading-relaxed">You agree not to use the Service to:</p>
                            <ul className="list-disc pl-6 mt-3 space-y-2 text-theme-text-secondary">
                                <li>Violate any applicable laws or regulations.</li>
                                <li>Create or distribute illegal, harmful, or offensive content.</li>
                                <li>Attempt to reverse engineer, disrupt, or gain unauthorized access to the Service or its underlying infrastructure.</li>
                                <li>Abuse the Google APIs in a manner that violates <a href="https://developers.google.com/terms" target="_blank" rel="noopener noreferrer" className="link-blue">Google&apos;s Terms of Service</a>.</li>
                                <li>Use the Service for automated bulk document creation in a way that constitutes API abuse.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">6. Intellectual Property</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                The content you convert using Docmaid remains your property. Docmaid does not claim any
                                ownership over your documents or their contents. The Docmaid application itself, including its
                                code, design, and branding, is owned by Docmaid and protected by intellectual property laws.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">7. Disclaimer of Warranties</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                The Service is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, either
                                express or implied, including but not limited to implied warranties of merchantability, fitness
                                for a particular purpose, or non-infringement. We do not warrant that the Service will be
                                uninterrupted, error-free, or completely secure.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">8. Limitation of Liability</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                To the fullest extent permitted by applicable law, Docmaid shall not be liable for any indirect,
                                incidental, special, consequential, or punitive damages, including but not limited to loss of
                                data, loss of profits, or loss of goodwill, arising out of or in connection with your use of
                                the Service.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">9. Third-Party Services</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                The Service integrates with third-party services including Google APIs and Neon database.
                                Your use of those services is subject to their respective terms of service and privacy policies.
                                We are not responsible for the practices of these third parties.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">10. Termination</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                We reserve the right to suspend or terminate your access to the Service at any time, with or
                                without notice, for conduct that we believe violates these Terms or is harmful to other users,
                                third parties, or the Service itself.
                            </p>
                            <p className="mt-4 text-theme-text-secondary">
                                You may stop using the Service at any time and request deletion of your account data by
                                contacting us.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">11. Changes to These Terms</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                We reserve the right to modify these Terms at any time. Changes will be posted on this page
                                with an updated &quot;Last updated&quot; date. Your continued use of the Service after changes are
                                posted constitutes your acceptance of the modified Terms.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">12. Governing Law</h2>
                            <p className="text-theme-text-secondary leading-relaxed">
                                These Terms shall be governed by and construed in accordance with applicable law. Any disputes
                                arising under these Terms shall be resolved through good-faith negotiation or, if necessary,
                                binding arbitration.
                            </p>
                        </section>

                        <section>
                            <h2 className="font-display text-2xl font-bold text-white mb-3">13. Contact</h2>
                            <p className="text-theme-text-secondary leading-relaxed">If you have any questions about these Terms, please contact us:</p>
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
