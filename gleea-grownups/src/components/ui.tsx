'use client';

/**
 * Small hover-aware primitives. The design prototype expressed hover via a
 * `style-hover` attribute; here we merge a hover style object on mouse-enter so
 * button/link hover states match without pulling in a CSS framework.
 */
import {
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';

export function HoverButton({
  style,
  hoverStyle,
  children,
  ...rest
}: {
  style?: CSSProperties;
  hoverStyle?: CSSProperties;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const [hover, setHover] = useState(false);
  return (
    <button
      {...rest}
      style={{ ...style, ...(hover ? hoverStyle : undefined) }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      {children}
    </button>
  );
}

export function HoverLink({
  style,
  hoverStyle,
  children,
  ...rest
}: {
  style?: CSSProperties;
  hoverStyle?: CSSProperties;
  children: ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const [hover, setHover] = useState(false);
  return (
    <a
      {...rest}
      style={{ ...style, ...(hover ? hoverStyle : undefined) }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {children}
    </a>
  );
}
