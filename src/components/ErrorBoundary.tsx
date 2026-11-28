import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let msg = error?.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(msg) as { error?: string; operationType?: string; path?: string };
      if (parsed?.error) {
        msg = `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'access'} on ${parsed.path})` : ''}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: msg };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-white dark:bg-[#0F1115] text-[#171717] dark:text-white">
          <div className="max-w-md w-full rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-6 space-y-4 shadow-lg">
            <div className="flex items-center gap-2.5">
              <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-7 h-7 object-contain" />
              <h2 className="text-[17px] font-semibold">Something went wrong</h2>
            </div>
            <p className="text-[13.5px] text-[#555] dark:text-[#D1D5DB] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium hover:opacity-90"
            >
              Reload AURA AI
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
