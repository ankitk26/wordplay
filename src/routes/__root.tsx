import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Wordplay - Daily Word Games',
      },
      {
        name: 'description',
        content:
          'Sharpen your mind with elegant word puzzles. Play Wordle, Spelling Bee, and Connections - daily word games inspired by NY Times.',
      },
      {
        name: 'keywords',
        content:
          'word games, wordle, spelling bee, connections, puzzles, daily games, word puzzles, brain games',
      },
      {
        name: 'author',
        content: 'Wordplay',
      },
      {
        name: 'theme-color',
        content: '#000000',
      },
      // Open Graph / Facebook
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:title',
        content: 'Wordplay - Daily Word Games',
      },
      {
        property: 'og:description',
        content:
          'Sharpen your mind with elegant word puzzles. Play Wordle, Spelling Bee, and Connections.',
      },
      {
        property: 'og:site_name',
        content: 'Wordplay',
      },
      // Twitter Card
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
      {
        name: 'twitter:title',
        content: 'Wordplay - Daily Word Games',
      },
      {
        name: 'twitter:description',
        content:
          'Sharpen your mind with elegant word puzzles. Play Wordle, Spelling Bee, and Connections.',
      },
      // Apple
      {
        name: 'apple-mobile-web-app-capable',
        content: 'yes',
      },
      {
        name: 'apple-mobile-web-app-status-bar-style',
        content: 'black-translucent',
      },
      {
        name: 'apple-mobile-web-app-title',
        content: 'Wordplay',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        type: 'image/x-icon',
        href: '/favicon.ico',
      },
      {
        rel: 'apple-touch-icon',
        sizes: '192x192',
        href: '/logo192.png',
      },
      {
        rel: 'apple-touch-icon',
        sizes: '512x512',
        href: '/logo512.png',
      },
      {
        rel: 'manifest',
        href: '/manifest.json',
      },
    ],
  }),

  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="dark">
        {children}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
