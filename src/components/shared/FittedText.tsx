import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';

type TextTag = 'span' | 'p' | 'div' | 'h1' | 'h2' | 'h3';
type TextAlign = 'start' | 'center' | 'end';

function getOriginClass(align: TextAlign): string {
  if (align === 'center') return 'origin-center';
  if (align === 'end') return 'origin-right rtl:origin-left';
  return 'origin-left rtl:origin-right';
}

function getFlexAlignClass(align: TextAlign): string {
  if (align === 'center') return 'justify-center text-center';
  if (align === 'end') return 'justify-end text-end';
  return 'justify-start text-start';
}

/**
 * Flutter-style FittedBox (BoxFit.scaleDown) for single words, numeric KPIs,
 * currency values, and short single-line labels inside cards.
 * Never wraps inside a word and never truncates with ellipsis — scales down
 * smoothly using compositor transforms while measuring untransformed width.
 */
export function FittedText({
  children,
  as: Tag = 'span',
  className = '',
  align = 'start',
  minScale = 0.55,
  title,
}: {
  children: React.ReactNode;
  as?: TextTag;
  className?: string;
  align?: TextAlign;
  minScale?: number;
  title?: string;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLSpanElement | null>(null);
  const [scale, setScale] = useState(1);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const available = container.clientWidth;
    const natural = content.offsetWidth;
    if (available <= 0 || natural <= 0) {
      setScale(1);
      return;
    }

    const next = natural > available ? Math.max(minScale, available / natural) : 1;
    setScale((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
  }, [minScale]);

  useLayoutEffect(() => {
    measure();

    const container = containerRef.current;
    if (!container) return;

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        measure();
      });
      ro.observe(container);
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, [measure, children]);

  return (
    <Tag
      ref={containerRef as React.RefObject<any>}
      title={title}
      className={`flex w-full min-w-0 max-w-full overflow-hidden whitespace-nowrap ${getFlexAlignClass(align)} ${className}`}
    >
      <span
        ref={contentRef}
        className={`inline-block shrink-0 whitespace-nowrap leading-[inherit] ${getOriginClass(align)}`}
        style={scale < 0.995 ? { transform: `scale(${scale})` } : undefined}
      >
        {children}
      </span>
    </Tag>
  );
}

/**
 * Wraps multi-word phrases strictly BETWEEN words (never inside a word).
 * If an individual word is still wider than its container, that single word
 * scales down smoothly like FittedBox instead of breaking mid-word.
 */
export function FittedPhrase({
  text,
  as: Tag = 'span',
  className = '',
  align = 'start',
  minScale = 0.62,
}: {
  text: string;
  as?: TextTag;
  className?: string;
  align?: TextAlign;
  minScale?: number;
}) {
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (words.length <= 1) {
    return (
      <FittedText as={Tag} className={className} align={align} minScale={minScale}>
        {text}
      </FittedText>
    );
  }

  return (
    <Tag
      className={`block w-full min-w-0 max-w-full whitespace-normal break-normal [overflow-wrap:normal] [word-break:normal] hyphens-none ${
        align === 'center' ? 'text-center' : align === 'end' ? 'text-end' : 'text-start'
      } ${className}`}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block max-w-full align-baseline whitespace-nowrap">
            <FittedText as="span" align={align} minScale={minScale} className="!w-auto max-w-full">
              {word}
            </FittedText>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}
