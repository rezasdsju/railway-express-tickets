import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

// Model output is untrusted. react-markdown escapes raw HTML and filters
// unsafe link protocols by default, so no extra sanitizer is required.
const components: Components = {
  p: ({ children }) => (
    <p className="leading-relaxed [&:not(:first-child)]:mt-3">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-3 list-disc space-y-1 pl-5 [&:first-child]:mt-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-3 list-decimal space-y-1 pl-5 [&:first-child]:mt-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-[#F4F1E8]">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  del: ({ children }) => <del className="text-[#8FA39B]">{children}</del>,
  h1: ({ children }) => (
    <h1 className="text-base font-semibold text-[#F4F1E8] [&:not(:first-child)]:mt-4">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-[15px] font-semibold text-[#F4F1E8] [&:not(:first-child)]:mt-4">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-semibold text-[#F4F1E8] [&:not(:first-child)]:mt-4">
      {children}
    </h3>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-[#F2B441] underline decoration-[#F2B441]/40 underline-offset-2 transition-colors hover:decoration-[#F2B441]"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-3 border-l-2 border-[#F2B441]/40 pl-3 text-[#A7B7B0]">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-[#08110F] p-3.5 text-[13px] leading-relaxed [&_code]:rounded-none [&_code]:bg-transparent [&_code]:p-0">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[0.85em] text-[#D7E0DC]">
      {children}
    </code>
  ),
  table: ({ children }) => (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-white/15 px-2.5 py-1.5 font-medium text-[#F4F1E8]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-white/10 px-2.5 py-1.5 text-[#D7E0DC]">
      {children}
    </td>
  ),
  hr: () => <hr className="mt-4 border-white/10" />,
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt ?? ""} className="mt-3 max-w-full rounded-lg" />
  ),
  input: ({ checked, disabled }) => (
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      readOnly
      className="mr-1.5 accent-[#F2B441]"
    />
  ),
}

export function AssistantMessage({ content }: { content: string }) {
  return (
    <div className="min-w-0 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
