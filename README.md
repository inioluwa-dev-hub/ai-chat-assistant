# AI Chat Assistant

A responsive, full-stack AI chat application featuring real-time streaming, persistent conversations, integrated calculator tools, and a modern chat interface with light and dark themes.

Built with Next.js, TypeScript, OpenAI, and the Vercel AI SDK.

![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?logo=openai&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## Live Demo

**[Launch AI Chat Assistant](https://ai-chat-app-rouge-beta.vercel.app)**

[Watch the application demo](./assets/demo.mp4)

The demo showcases real-time AI streaming, response cancellation, calculator tool integration, and recovery from a simulated network failure.

## Screenshots

### Dark Mode

![Dark mode interface](./assets/desktop-dark.png)

### Light Mode

![Light mode interface](./assets/desktop-light.png)

### Mobile Experience

<img src="./assets/mobile.png" alt="Responsive mobile chat interface" width="300">

### Integrated Calculator Tool

![Calculator tool demonstration](./assets/calculator-tool.png)

## Key Features

- **Real-time AI streaming:** Responses appear progressively as they are generated.
- **Stop generation:** Cancel an ongoing AI response.
- **Conversation management:** Create, switch, rename, and delete conversations.
- **Conversation persistence:** Restore previous conversations after refreshing the browser.
- **Message editing:** Edit previously submitted messages.
- **Response regeneration:** Generate an alternative AI response.
- **Copy responses:** Copy AI-generated text with a single click.
- **Calculator integration:** Perform arithmetic and percentage calculations using an integrated tool.
- **Markdown rendering:** Display headings, lists, tables, and code blocks.
- **Error recovery:** Retry failed requests without restarting the application.
- **Light and dark themes:** Switch between two interface themes.
- **Chat export:** Export conversations as text files.
- **Responsive design:** Use the application on desktop and mobile devices.
- **API rate limiting:** Protect the chat endpoint against excessive requests.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js | Full-stack application framework |
| React | Interactive user interface |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive styling |
| OpenAI API | AI response generation |
| Vercel AI SDK | Streaming and tool integration |
| Upstash Redis | API rate limiting |
| Zod | Tool input validation |
| React Markdown | Markdown response rendering |
| Vercel | Production hosting and deployment |

## Application Architecture

```mermaid
flowchart TD
    A[User] --> B[React Chat Interface]
    B --> C[Next.js Chat API]
    C --> D[Upstash Redis Rate Limiter]
    D --> E[Vercel AI SDK]
    E --> F[OpenAI API]
    E <--> G[Calculator Tool]
    E --> H[Streaming Response]
    H --> B
    B <--> I[Browser Conversation Storage]
```

The frontend manages the chat interface, conversation history, and user interactions. The backend validates request limits, communicates with the AI model, executes supported calculator operations, and streams responses back to the client.

## Engineering Decisions

### Streaming Responses

Streaming improves perceived responsiveness by displaying generated text progressively instead of waiting for the entire response to finish.

### Rate Limiting

The chat API uses Upstash Redis with a sliding-window rate limit of 10 requests per minute per IP address.

Requests exceeding the limit receive an HTTP 429 response.

### Tool Integration

The calculator tool supports addition, subtraction, multiplication, division, and percentage calculations. Zod validates tool inputs, and division by zero is handled explicitly.

### Error Handling

The application provides user-facing error messages and retry functionality. Backend errors are handled without exposing sensitive credentials to the client.

### Environment Security

API credentials are managed through environment variables. Local environment files are excluded from version control, and an environment template is provided for setup.

## Getting Started

### Prerequisites

- Node.js 20.9 or newer
- npm
- An OpenAI API key
- An Upstash Redis database

### 1. Clone the Repository

```bash
git clone https://github.com/inioluwa-dev-hub/ai-chat-assistant.git
cd ai-chat-assistant
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root using `.env.example` as a template.

```env
OPENAI_API_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Populate these variables with your own credentials.

Never commit `.env.local` or share your API keys publicly.

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Run a Production Build

```bash
npm run build
npm run start
```

## Project Structure

```text
ai-chat-assistant/
├── assets/
│   ├── desktop-dark.png
│   ├── desktop-light.png
│   ├── mobile.png
│   ├── calculator-tool.png
│   └── demo.mp4
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── chat/
│   │   │       └── route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── Sidebar.tsx
│   └── lib/
│       └── ratelimit.ts
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
└── README.md
```

## Testing and Accessibility

The application has undergone manual functional testing in local development and production environments.

| Test | Result |
| --- | --- |
| AI response streaming | Passed |
| Stop generation | Passed |
| Response regeneration | Passed |
| Message editing | Passed |
| Copy response | Passed |
| Conversation persistence | Passed |
| Conversation renaming and deletion | Passed |
| Calculator tool execution | Passed |
| Error recovery and retry | Passed |
| Light and dark theme switching | Passed |
| Chat export | Passed |
| Mobile responsiveness | Passed |
| API rate limiting | Passed |
| Production build | Passed |

Accessibility improvements include visible keyboard focus indicators, accessible labels for selected interface controls, improved form field identification, responsive layouts, and improved light-mode colour contrast.

Testing has included desktop browsers, incognito browsing, mobile device emulation, and a physical mobile device.

These are manual testing results rather than automated test coverage or formal accessibility certification.

## Engineering Case Study

Read the [Engineering Case Study](CASE_STUDY.md) to explore
the project's technical challenges, architectural decisions,
performance optimization, testing results and future improvements.

## Performance Benchmarks

The deployed application was evaluated using Chrome Lighthouse
on desktop and simulated mobile devices.

### Lighthouse Scores

| Category | Desktop Before | Desktop After | Latest Mobile |
|---|---:|---:|---:|
| Performance | 92 | 100 | 84 |
| Accessibility | 100 | 100 | 100* |
| Best Practices | 100 | 100 | 100* |
| SEO | 100 | 100 | 100* |

*Mobile category scores verified in earlier post-optimization audits.

### Desktop Performance Metrics

| Metric | Before | After |
|---|---:|---:|
| First Contentful Paint | 1.0 s | 0.4 s |
| Largest Contentful Paint | 1.0 s | 0.6 s |
| Total Blocking Time | 160 ms | 50 ms |
| Cumulative Layout Shift | 0 | 0 |
| Speed Index | 1.5 s | 0.5 s |

### Optimization Approach

- Implemented lazy loading for the Markdown rendering component.
- Deferred Markdown dependencies until message rendering.
- Improved responsive Markdown table styling.
- Observed an approximately 18.8% reduction in estimated unused
  JavaScript in two post-optimization mobile audits.

### Lighthouse Reports


| Desktop Lighthouse Results | Mobile Lighthouse Results |
| :---: | :---: |
| <img src="assets/lighthouse-desktop-after.png" width="400" alt="Desktop Lighthouse Results"> | <img src="assets/lighthouse-mobile-after.png" width="400" alt="Mobile Lighthouse Results"> |
| [View desktop baseline](assets/lighthouse-desktop.png) | [View mobile baseline](assets/lighthouse-mobile.png) |


### Benchmark Limitations

Post-optimization mobile performance scores ranged from 74 to 84,
with a median of 79.5 compared with an original baseline of 80.

These results represent individual Lighthouse laboratory audits,
not guaranteed real-world performance. The observed changes cannot
be attributed solely to lazy loading without further controlled testing.

Reducing mobile main-thread blocking time remains a future
optimization priority.

## Known Limitations

- Conversations are stored locally in the browser rather than synchronized across devices.
- User authentication and cloud-based conversation storage are not implemented.
- AI responses depend on external API availability and usage limits.
- Rate limiting is IP-based rather than account-based.
- Automated test coverage and formal accessibility auditing remain future improvements.

## Future Improvements

- User authentication and account management.
- Database-backed conversation storage.
- Cross-device conversation synchronization.
- Additional AI tools and file upload support.
- Automated unit, integration, and end-to-end testing.
- Performance monitoring and accessibility auditing.

## Deployment

The application is deployed on Vercel with production environment variables configured through the Vercel dashboard.

Updates pushed to the connected GitHub branch trigger new deployments.

## License

This project is licensed under the MIT License.

See the [LICENSE](./LICENSE) file for details.

## Author

**Inioluwa Heritage**

Developer passionate about building practical, responsive, and intelligent web applications.

[GitHub Profile](https://github.com/inioluwa-dev-hub)

---

Built with Next.js, TypeScript, and OpenAI.
