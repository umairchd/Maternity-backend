import { Component, type ErrorInfo, type ReactNode } from "react";
import i18n from "i18next";

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Unhandled UI error", error, info.componentStack);
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas p-4">
        <div className="w-full max-w-sm rounded-card bg-paper p-6 text-center shadow-soft">
          <h1 className="text-lg font-medium">{i18n.t("errors.crashTitle")}</h1>
          <p className="mt-2 text-sm text-muted">
            {i18n.t("errors.crashBody")}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-glow mt-5 h-10 rounded-pill px-5 text-sm font-medium text-white shadow-accent"
          >
            {i18n.t("errors.reload")}
          </button>
        </div>
      </div>
    );
  }
}
