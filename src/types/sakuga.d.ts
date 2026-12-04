import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface SakugaButtonElement extends HTMLElement {
  variant?: 'primary' | 'secondary' | string;
  disabled: boolean;
  impact(): void;
  done(hold?: number): void;
}

export interface SakugaTabsChangeDetail {
  index: number;
  value: string;
  label: string;
}

export interface SakugaTabsElement extends HTMLElement {
  selected: number;
  readonly value: string;
}

export interface SakugaToastElement extends HTMLElement {
  readonly open: boolean;
  show(text?: string): void;
  hide(): void;
}

type CustomElementProps<T extends HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'sakuga-button': CustomElementProps<SakugaButtonElement> & {
        variant?: 'primary' | 'secondary';
        type?: 'button' | 'submit';
        disabled?: boolean;
      };
      'sakuga-tabs': CustomElementProps<SakugaTabsElement> & {
        label?: string;
        selected?: string | number;
      };
      'sakuga-toast': CustomElementProps<SakugaToastElement> & {
        message?: string;
        duration?: string | number;
      };
    }
  }
}

export {};
