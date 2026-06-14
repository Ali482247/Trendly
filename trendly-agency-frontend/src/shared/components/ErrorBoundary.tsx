import React, { Component, type ReactNode } from "react";
import { Translation } from "react-i18next";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <Translation>
          {(t) => (
            <main className="bg-background min-h-svh w-full">
              <div className="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-8 px-6 py-12 text-center">
                <img src="/logo-wordmark.svg" alt="Trendly" className="h-10 w-auto" />

                <div className="flex flex-col items-center gap-3">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-foreground text-xl font-semibold tracking-tight">
                      {t("error.title")}
                    </h2>
                    <p className="text-muted-foreground text-sm leading-6">
                      {this.state.error?.message || t("error.defaultMessage")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => this.setState({ hasError: false, error: undefined })}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 mt-4 inline-flex h-10 items-center justify-center rounded-md px-6 text-sm font-medium transition-colors"
                  >
                    {t("error.tryAgain")}
                  </button>
                </div>
              </div>
            </main>
          )}
        </Translation>
      );
    }

    return this.props.children;
  }
}
