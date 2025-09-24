import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onWebGLError: (error: Error) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('WebGL Error Boundary caught an error:', error, errorInfo);
    
    // Check if it's a WebGL-related error
    const isWebGLError = error.message.includes('WebGL') || 
                        error.message.includes('context') ||
                        error.message.includes('renderer') ||
                        error.message.includes('canvas');
    
    if (isWebGLError) {
      this.props.onWebGLError(error);
    }
  }

  render() {
    if (this.state.hasError) {
      // Don't render anything on WebGL errors - let parent handle fallback
      return null;
    }

    return this.props.children;
  }
}