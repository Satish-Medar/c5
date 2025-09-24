/**
 * Robust WebGL detection utility that tests with Canvas-like attributes
 */
export function detectWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false; // SSR guard
  }

  try {
    const canvas = document.createElement('canvas');
    
    // Test WebGL2 first, then WebGL1 with same attributes as Canvas component
    const contextAttributes = {
      antialias: true,
      alpha: true,
      depth: true,
      stencil: true,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false
    };
    
    // Try WebGL2 first
    let gl = canvas.getContext('webgl2', contextAttributes);
    
    // Fallback to WebGL1
    if (!gl) {
      gl = canvas.getContext('webgl', contextAttributes) || 
           canvas.getContext('experimental-webgl', contextAttributes);
    }
    
    if (!gl) {
      return false;
    }
    
    // Test basic WebGL functionality - ensure it's actually a WebGL context
    if ('createShader' in gl && 'VERTEX_SHADER' in gl) {
      const shader = gl.createShader((gl as WebGLRenderingContext).VERTEX_SHADER);
      if (!shader) {
        return false;
      }
      (gl as WebGLRenderingContext).deleteShader(shader);
    } else {
      return false; // Not a WebGL context
    }
    return true;
  } catch (error) {
    console.warn('WebGL detection failed:', error);
    return false;
  }
}

export function getWebGLErrorMessage(): string {
  if (typeof window === 'undefined') {
    return 'WebGL unavailable (server-side)';
  }

  const canvas = document.createElement('canvas');
  let message = 'WebGL is not supported in this browser or environment.';
  
  try {
    const contextAttributes = {
      antialias: true,
      alpha: true,
      depth: true,
      stencil: true,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false
    };
    
    const gl = canvas.getContext('webgl2', contextAttributes) ||
               canvas.getContext('webgl', contextAttributes) ||
               canvas.getContext('experimental-webgl', contextAttributes);
               
    if (!gl) {
      message = 'WebGL is not enabled or supported. Please update your browser or enable WebGL.';
    }
  } catch (error) {
    message = `WebGL initialization error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
  
  return message;
}