# Agent Guidelines for rising-sun

## Commands
- Build: `npm run build`
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Start: `npm run start`

## Code Style
- Use TypeScript with strict mode enabled
- Tab width: 2 spaces for most files (ts/tsx/js/css), 4 spaces for HTML/templates
- Max line length: 80 characters
- Use named exports rather than default exports
- Error handling: Use TypeScript's strict mode for type safety

## Imports
- Use absolute imports with @ alias (e.g., `@/components/MyComponent`)
- Group imports: React/Next.js first, then external packages, then internal modules
- Sort imports alphabetically within groups

## Component Guidelines
- Use functional components with TypeScript interfaces for props
- Place styles in `.module.css` files next to components
- Follow Next.js 14+ conventions for routing and data fetching
- Keep components small and focused on a single responsibility

## Types
- Always define prop types using TypeScript interfaces
- Use strict TypeScript features (enabled in tsconfig)