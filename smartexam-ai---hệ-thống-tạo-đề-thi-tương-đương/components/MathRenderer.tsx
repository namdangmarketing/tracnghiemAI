
import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathRendererProps {
  text: string;
  className?: string;
}

const MathRenderer: React.FC<MathRendererProps> = ({ text, className = "" }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      // Basic regex to find $...$ or $$...$$
      const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g);
      containerRef.current.innerHTML = '';

      parts.forEach(part => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const span = document.createElement('span');
          span.className = 'block my-2 text-center';
          katex.render(part.slice(2, -2), span, { displayMode: true, throwOnError: false });
          containerRef.current?.appendChild(span);
        } else if (part.startsWith('$') && part.endsWith('$')) {
          const span = document.createElement('span');
          katex.render(part.slice(1, -1), span, { displayMode: false, throwOnError: false });
          containerRef.current?.appendChild(span);
        } else {
          containerRef.current?.appendChild(document.createTextNode(part));
        }
      });
    }
  }, [text]);

  return <div ref={containerRef} className={`${className} leading-relaxed`} />;
};

export default MathRenderer;
