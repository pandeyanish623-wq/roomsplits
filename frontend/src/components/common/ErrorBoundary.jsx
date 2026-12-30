import { Component } from "react";
import { AlertTriangle, RefreshCw, Compass } from "lucide-react";
import Button, { getButtonClasses } from "../ui/Button";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-14">
          <div className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-7 text-center shadow-sm sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--rs-cream-beige)]/60 text-[var(--rs-burgundy)]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-[var(--rs-burgundy)]">
              Something went wrong on this page.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--rs-muted)]">
              An unexpected display issue occurred. Reload this page or return to
              Browse Properties to continue.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={this.handleReload}
              >
                <RefreshCw className="h-4 w-4" />
                Reload page
              </Button>
              <a
                href="/"
                className={getButtonClasses({
                  variant: "secondary",
                  size: "md",
                  className: "border-[var(--rs-cream-beige)]",
                })}
              >
                <Compass className="h-4 w-4 text-[var(--rs-burgundy)]" />
                Back to Explore
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
