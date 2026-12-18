import { Component, type ErrorInfo, type ReactNode } from 'react'

/**
 * Catches any failure while creating or rendering the 3D world (WebGL context creation errors, shader errors,
 * GPU driver problems…) and calls `onError`, so the page falls back to the 2D background instead of going blank.
 */
export default class SceneBoundary extends Component<{ children: ReactNode; onError: (e: Error) => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('3D scene disabled, falling back to the 2D background:', error, info.componentStack)
    this.props.onError(error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
