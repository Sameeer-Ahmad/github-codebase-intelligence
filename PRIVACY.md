# Privacy Policy — GitHub Codebase Intelligence

**Last updated:** August 24, 2026

GitHub Codebase Intelligence ("the extension") is an open-source, portfolio browser extension that helps developers understand public GitHub repositories. This policy explains what information the extension reads, what is sent to its backend service, and how that data is used.

## 1. Information Read From Your Active Browser Tab

When the extension's popup or side panel is open, it reads the URL of the currently active browser tab in order to detect whether you are viewing a public repository page on `github.com`. Only the repository owner and repository name are extracted from that URL (for example, `owner/repo`). The full URL, any query parameters, page content, browsing history, or activity on any other tab is never read or retained.

## 2. Information Sent From the Extension to Our Backend

When you use the extension's analysis features, only the repository owner and repository name are sent to our backend API, as part of the request URL (for example, a request for `owner/repo`'s analysis). No other data — including your identity, browser information, or any data from the page itself — is sent by the extension.

## 3. Repository Information Our Backend Retrieves From GitHub

Once it receives a repository owner/name, our backend independently queries GitHub's public REST API (server-side, not from your browser) to retrieve that repository's public metadata (such as description, stars, license, and default branch), its file tree, and the contents of its README and a small, bounded set of source files used to build the analysis.

## 4. Repository Content Sent to Google Gemini for AI Features

The extension offers two optional, user-triggered AI features ("Generate AI Overview" and "Generate Advanced Insights"). These are **not** run automatically — they only run when you explicitly click the corresponding button. When triggered, our backend sends the repository's README content and a small set of selected, truncated source file excerpts (retrieved in step 3) to Google's Gemini API to generate a natural-language summary. No data from your browser, your identity, or your activity is included in these requests — only the public repository content described above.

## 5. AI Requests Are Made by Our Backend, Not the Extension

The extension never communicates with Google Gemini directly and does not hold any AI provider credentials. All AI requests are made server-side by our backend on your behalf, using our own API credentials.

## 6. What Is Stored Locally in Your Browser

When you generate an AI Overview or Advanced Insights for a repository, the resulting result is cached locally in your browser using `chrome.storage.local`, so it can be revisited later without regenerating it. This local cache is limited to the 20 most recently generated repositories; older entries are automatically removed once that limit is exceeded. This data stays on your device — it is not synced, transmitted elsewhere, or accessible to us.

## 7. What We Do NOT Collect

The extension does not collect, read, or transmit:

- Your browsing history
- Cookies
- Passwords
- Authentication credentials or tokens
- Financial information
- Health information
- Any content from websites other than the public `github.com` repository page you are actively viewing (and even then, only the owner/repository name)

## 8. No Sale of Data, No Advertising

We do not sell, rent, or share any data with third parties for advertising or marketing purposes, and the extension contains no analytics, tracking, or advertising code.

## 9. Third-Party Processing

Two third-party services are involved in producing analysis results, both invoked only by our backend, never by the extension directly:

- **GitHub REST API** — to retrieve public repository data.
- **Google Gemini API** — to generate AI-powered summaries, only when you explicitly request an AI feature, and only using the public repository content described in Section 4.

Each of these providers processes data under their own respective terms and privacy practices.

## 10. Public Repositories Only

This extension is designed to work with **public** GitHub repositories only. It does not authenticate as you and cannot access private repositories on your behalf.

## 11. Data Retention and Deletion

Cached AI results are stored only on your local device via `chrome.storage.local` and are automatically capped at the 20 most recent repositories, with older entries evicted first. This local cache is removed automatically if you uninstall the extension, and can also be cleared at any time using Chrome's own "Clear browsing data" controls for extension storage. Our backend does not intentionally persist repository data or AI-generated results after an analysis request is completed.

## 12. Changes to This Policy

As this is an actively developed open-source project, this policy may be updated as functionality changes. Material changes will be reflected in the "Last updated" date above.

## 13. Contact

Questions about this policy or the extension can be directed to the project's GitHub Issues page: https://github.com/Sameeer-Ahmad/github-codebase-intelligence/issues
