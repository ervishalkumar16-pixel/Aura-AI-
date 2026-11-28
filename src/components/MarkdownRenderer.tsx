import { Check, Copy } from 'lucide-react';
import React, { useState } from 'react';

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] overflow-hidden bg-[#F8F9FA] dark:bg-[#14171D]">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#EAEAEA] dark:border-[#262A34] bg-[#F1F1F2] dark:bg-[#1B1F27]">
        <span className="text-[11px] font-mono text-[#666] dark:text-[#9CA3AF]">{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] font-medium text-[#555] dark:text-[#D1D5DB] hover:text-[#171717] dark:hover:text-white transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#16A36A]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono text-[#171717] dark:text-[#E5E7EB]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={k++} className="font-semibold text-[#171717] dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={k++}
          className="px-1.5 py-0.5 rounded bg-[#F1F1F2] dark:bg-[#222631] font-mono text-[12.5px] text-[#171717] dark:text-[#E5E7EB]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        const href = /^https?:\/\//i.test(m[2]) ? m[2] : '#';
        nodes.push(
          <a
            key={k++}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#347FE0] underline underline-offset-2 hover:opacity-80"
          >
            {m[1]}
          </a>
        );
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function MarkdownRenderer({ content }: { content: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = content.split('\n');
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(<CodeBlock key={key++} lang={lang} code={codeLines.join('\n')} />);
      continue;
    }

    // Markdown Table
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={key++} className="my-3 overflow-x-auto rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead className="bg-[#F7F7F8] dark:bg-[#1B1F27]">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3.5 py-2 font-semibold border-b border-[#EAEAEA] dark:border-[#262A34]">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="border-b last:border-b-0 border-[#EAEAEA] dark:border-[#262A34]">
                  {r.map((c, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2">
                      {renderInline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const hMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (hMatch) {
      const level = hMatch[1].length;
      const cls =
        level === 1
          ? 'text-lg font-semibold mt-4 mb-2'
          : level === 2
          ? 'text-base font-semibold mt-3.5 mb-1.5'
          : 'text-[14.5px] font-semibold mt-3 mb-1';
      blocks.push(
        <div key={key++} className={cls}>
          {renderInline(hMatch[2])}
        </div>
      );
      i++;
      continue;
    }

    // Bullet / numbered lists
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const isOrdered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        i++;
      }
      const ListTag = isOrdered ? 'ol' : 'ul';
      blocks.push(
        <ListTag
          key={key++}
          className={`my-2 pl-5 space-y-1 ${isOrdered ? 'list-decimal' : 'list-disc'} text-[14.5px] leading-relaxed`}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ListTag>
      );
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    blocks.push(
      <p key={key++} className="my-1.5 text-[14.5px] leading-relaxed whitespace-pre-wrap">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1 text-[#171717] dark:text-[#E5E7EB]">{blocks}</div>;
}
