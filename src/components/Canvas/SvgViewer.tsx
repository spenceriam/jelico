import { useMemo } from 'react'

/** Render untrusted SVG without scripts or access to the app origin. */
export function SvgViewer({ content, title }: { content: string; title: string }) {
  const srcDoc = useMemo(() => `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'" />
    <style>
      html, body { margin: 0; width: 100%; height: 100%; background: transparent; }
      body { display: flex; align-items: center; justify-content: center; overflow: auto; }
      svg { max-width: 100%; max-height: 100%; }
    </style>
  </head>
  <body>${content}</body>
</html>`, [content])

  return (
    <iframe
      srcDoc={srcDoc}
      className="h-full w-full border-0 bg-bg-deep"
      sandbox=""
      title={title}
    />
  )
}
