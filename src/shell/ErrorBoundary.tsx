import { Component, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  /** Shown in place of the children once one of them could not be drawn. */
  fallback: ReactNode
  children: ReactNode
}

/**
 * Keeps an error while drawing from leaving the app blank (NFR-5.d). React needs a class for this, and
 * logs the error itself. Give it a new `key` to try the children again.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  { broken: boolean }
> {
  override state = { broken: false }

  static getDerivedStateFromError(): { broken: boolean } {
    return { broken: true }
  }

  override render(): ReactNode {
    return this.state.broken ? this.props.fallback : this.props.children
  }
}
