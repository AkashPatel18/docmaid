import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Privacy Policy',
    description: 'Privacy Policy for Docmaid — how we collect, use, and protect your data.',
}

const LAST_UPDATED = 'February 24, 2026'

export default function PrivacyPage() {
    return (
        <main className="min-h-screen bg-white">
            {/* Nav */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <span className="font-display font-bold text-xl text-gray-900">Docmaid</span>
                    </Link>
                    <Link href="/" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors">
                        ← Back to home
                    </Link>
                </div>
            </nav>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-6 pt-32 pb-24">
                <div className="mb-10">
                    <span className="badge badge-primary mb-4 inline-flex">Legal</span>
                    <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">Privacy Policy</h1>
                    <p className="text-gray-500 text-sm">Last updated: {LAST_UPDATED}</p>
                </div>

                <div className="prose prose-gray max-w-none space-y-10 text-gray-700 leading-relaxed">

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">1. Overview</h2>
                        <p>
                            Docmaid (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is a web application that converts Markdown documents into
                            formatted Google Docs. We are committed to protecting your privacy. This Privacy Policy
                            explains what information we collect, how we use it, and your rights regarding that information.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">2. Information We Collect</h2>
                        <p>When you sign in with Google, we receive the following data from Google&apos;s OAuth service:</p>
                        <ul className="list-disc pl-6 mt-3 space-y-2">
                            <li><strong>Google Account Email</strong> — used to identify your account and communicate with you.</li>
                            <li><strong>Display Name &amp; Profile Picture</strong> — displayed in the app UI.</li>
                            <li><strong>OAuth Access Token &amp; Refresh Token</strong> — stored securely in our database to allow
                                Docmaid to create and write to Google Docs on your behalf without requiring you to re-authenticate every session.</li>
                        </ul>
                        <p className="mt-4">
                            We do <strong>not</strong> store the Markdown content you paste into Docmaid. Your documents
                            are created directly in your Google Drive via the Google Docs API and are never written to our servers.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">3. How We Use Your Information</h2>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>To authenticate you via Google OAuth and maintain your session.</li>
                            <li>To create Google Docs in your Google Drive using the Google Docs API
                                (<code className="text-sm bg-gray-100 px-1 py-0.5 rounded">auth/documents</code> scope).</li>
                            <li>To access and manage the Drive files created by Docmaid
                                (<code className="text-sm bg-gray-100 px-1 py-0.5 rounded">auth/drive.file</code> scope — limited to files our app creates).</li>
                            <li>To improve the application through anonymized analytics (if Google Analytics is enabled).</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">4. Google API Scopes</h2>
                        <p>Docmaid uses the following Google OAuth scopes:</p>
                        <div className="mt-4 border border-border rounded-xl overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Scope</th>
                                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Purpose</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-t border-border">
                                        <td className="px-4 py-3 font-mono text-xs text-primary-700">openid, email, profile</td>
                                        <td className="px-4 py-3 text-gray-600">Basic identity for sign-in</td>
                                    </tr>
                                    <tr className="border-t border-border">
                                        <td className="px-4 py-3 font-mono text-xs text-primary-700">auth/documents</td>
                                        <td className="px-4 py-3 text-gray-600">Create and format new Google Docs from your Markdown</td>
                                    </tr>
                                    <tr className="border-t border-border">
                                        <td className="px-4 py-3 font-mono text-xs text-primary-700">auth/drive.file</td>
                                        <td className="px-4 py-3 text-gray-600">Access only the Drive files that Docmaid creates (not your entire Drive)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-4 text-sm text-gray-500">
                            We request the minimum scopes necessary. The <code className="bg-gray-100 px-1 py-0.5 rounded">drive.file</code> scope
                            only grants access to files created by Docmaid — we cannot read or modify any other files in your Google Drive.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">5. Data Storage &amp; Security</h2>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Account information and OAuth tokens are stored in a secure PostgreSQL database (Neon).</li>
                            <li>All data is transmitted over HTTPS/TLS.</li>
                            <li>We do not sell, rent, or share your personal information with third parties except as required by law.</li>
                            <li>OAuth tokens are encrypted at rest and are only used to make Google API calls on your behalf.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">6. Data Retention</h2>
                        <p>
                            We retain your account data and OAuth tokens for as long as you have an active account.
                            If you wish to delete your data, you can:
                        </p>
                        <ul className="list-disc pl-6 mt-3 space-y-2">
                            <li>Revoke Docmaid&apos;s access at any time via your <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Google Account permissions page</a>.</li>
                            <li>Contact us at the email below to request full data deletion from our database.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">7. Third-Party Services</h2>
                        <ul className="list-disc pl-6 space-y-2">
                            <li><strong>Google APIs</strong> — for authentication and document creation. Subject to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Google&apos;s Privacy Policy</a>.</li>
                            <li><strong>Neon</strong> — serverless PostgreSQL for data storage. Subject to <a href="https://neon.tech/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Neon&apos;s Privacy Policy</a>.</li>
                            <li><strong>Google Analytics</strong> (optional) — anonymized usage analytics if configured.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">8. Children&apos;s Privacy</h2>
                        <p>
                            Docmaid is not directed at children under the age of 13. We do not knowingly collect personal
                            information from children under 13.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">9. Changes to This Policy</h2>
                        <p>
                            We may update this Privacy Policy from time to time. Changes will be posted on this page with
                            an updated &quot;Last updated&quot; date. Continued use of Docmaid after changes constitutes acceptance
                            of the revised policy.
                        </p>
                    </section>

                    <section>
                        <h2 className="font-display text-2xl font-bold text-gray-900 mb-3">10. Contact Us</h2>
                        <p>
                            If you have questions about this Privacy Policy or wish to request data deletion, please contact us at:
                        </p>
                        <div className="mt-4 card p-6">
                            <p className="font-semibold text-gray-900">Docmaid</p>
                            <p className="text-gray-600 mt-1">Email: <a href="mailto:contact.docmaid@gmail.com" className="text-primary-600 hover:underline">contact.docmaid@gmail.com</a></p>
                        </div>
                    </section>
                </div>
            </div>

            {/* Footer */}
            <footer className="py-8 px-6 bg-gray-900 text-gray-400">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-gradient-primary flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <span className="font-display font-semibold text-white">Docmaid</span>
                    </div>
                    <div className="flex gap-6 text-sm">
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </footer>
        </main>
    )
}
