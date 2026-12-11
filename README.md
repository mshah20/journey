# Journey Client

The Journey client is a React, TypeScript, and Vite application for tracking job applications, saving company job boards, and viewing application statistics.

The API is maintained separately in the [Journey server repository](https://github.com/mshah20/journey-backend). See its README for backend setup, Firebase configuration, and API routes.

## Requirements

- Node.js and npm.
- The Journey API running locally or deployed.

## Local development

Install client dependencies:

```bash
npm install
```

Create a `.env` file in this directory and set the API base URL:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Start the development server:

```bash
npm run dev
```

If the server repository is checked out beside this directory as `../server`, you can start both development servers with:

```bash
npm run dev:all
```

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run dev:all` | Start the client and sibling server development servers together. |
| `npm run build` | Type-check and create the production build in `dist`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run the client component tests once. |
