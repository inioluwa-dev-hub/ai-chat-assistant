
# Engineering Case Study: AI Chat Assistant

**Developer:** Inioluwa Heritage

## Problem

I wanted to build a responsive AI chat application that went beyond basic prompt-and-response functionality, providing a reliable, interactive experience with conversation persistence, real-time streaming and integrated tools.

## Constraints

The project required secure API integration, controlled API usage, responsive layouts, readable AI-generated content and graceful recovery from network failures.

## Engineering Decisions

I built the application using Next.js, TypeScript, Tailwind CSS, OpenAI and the Vercel AI SDK.

I implemented browser-based conversation persistence, response cancellation, regeneration, message editing, chat export and an integrated calculator tool.

To control API usage, I integrated Upstash Redis with a sliding-window rate limit of 10 requests per minute per IP address.

During development, I resolved deployment configuration issues, improved error handling, refined mobile layouts and addressed Markdown readability and accessibility concerns.

Lighthouse diagnostics also motivated me to implement lazy loading for the Markdown renderer and investigate unnecessary initial JavaScript loading.

## Results

- Successfully deployed the application on Vercel.
- Verified core functionality on desktop and mobile devices.
- Confirmed rate limiting and network failure recovery.
- Recorded desktop Lighthouse performance scores of 92 before and 100 after optimization.
- Achieved 100 in desktop Accessibility, Best Practices and SEO audits.
- Observed an 18.8% reduction in estimated unused JavaScript.
- Recorded post-optimization mobile performance scores ranging from 74 to 84.

These laboratory measurements showed promising desktop results but inconclusive overall mobile performance improvements.

## Future Improvements

Future development will focus on reducing mobile main-thread blocking, introducing automated regression tests, implementing authentication and adding database-backed conversation synchronization.
