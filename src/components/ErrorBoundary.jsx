import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong while displaying this view.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-8 max-w-lg rounded-2xl border border-rose-500/30 bg-slate-900 p-6 text-center shadow-xl">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-slate-100">
            Display temporarily interrupted
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">{this.state.message}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-500/20 px-4 text-sm font-semibold text-sky-300 ring-1 ring-sky-500/40 transition-colors hover:bg-sky-500/30"
          >
            <RotateCcw className="h-4 w-4" />
            Recover View
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
