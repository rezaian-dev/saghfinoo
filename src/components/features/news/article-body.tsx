// Renders article Markdown. Raw HTML is not parsed, and react-markdown drops unsafe link protocols.
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h1: ({ children }) => <h2 className="mt-8 text-2xl font-bold text-gray-12">{children}</h2>,
  h2: ({ children }) => <h3 className="mt-6 text-xl font-bold text-gray-12">{children}</h3>,
  h3: ({ children }) => <h4 className="mt-5 text-lg font-bold text-gray-12">{children}</h4>,
  p: ({ children }) => <p className="leading-8 text-gray-11">{children}</p>,
  ul: ({ children }) => <ul className="list-disc space-y-2 ps-6 leading-8 text-gray-11">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-2 ps-6 leading-8 text-gray-11">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="border-s-4 border-primary ps-4 text-gray-8">{children}</blockquote>,
  strong: ({ children }) => <strong className="font-bold text-gray-12">{children}</strong>,
  a: ({ href, children }) => {
    const external = href?.startsWith("http");
    return (
      <a href={href} className="text-primary underline underline-offset-4" target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer nofollow" : undefined}>
        {children}
      </a>
    );
  },
};

export default function ArticleBody({ markdown }: { markdown: string }) {
  return (
    <div className="space-y-4">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>{markdown}</Markdown>
    </div>
  );
}
