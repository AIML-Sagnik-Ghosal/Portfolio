export const WEBGPU_MODEL_ID = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';

let engineInstance = null;
let enginePromise = null;

export async function checkWebGpuSupport() {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) {
    return {
      supported: false,
      reason: 'WebGPU is not exposed by this browser. Using Instant Graph Fallback.',
    };
  }
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return {
        supported: false,
        reason: 'No compatible WebGPU GPU adapter detected. Using Instant Graph Fallback.',
      };
    }
    return { supported: true, reason: '' };
  } catch {
    return {
      supported: false,
      reason: 'WebGPU initialization blocked in this environment. Using Instant Graph Fallback.',
    };
  }
}

export function isWebLlmReady() {
  return Boolean(engineInstance);
}

export async function getOrCreateWebLlmEngine(onProgress) {
  if (engineInstance) return engineInstance;
  if (!enginePromise) {
    enginePromise = (async () => {
      try {
        const webllm = await import('@mlc-ai/web-llm');
        const engine = await webllm.CreateMLCEngine(WEBGPU_MODEL_ID, {
          initProgressCallback: (report) => {
            if (onProgress) onProgress(report);
          },
        });
        engineInstance = engine;
        return engine;
      } catch (err) {
        enginePromise = null;
        throw err;
      }
    })();
  }
  return enginePromise;
}

export async function streamWebLlmAnswer(messages, { onToken, onProgress }) {
  const engine = await getOrCreateWebLlmEngine(onProgress);
  const chunks = await engine.chat.completions.create({
    messages,
    temperature: 0.2,
    max_tokens: 340,
    stream: true,
  });

  let fullText = '';
  for await (const chunk of chunks) {
    const delta = chunk?.choices?.[0]?.delta?.content || '';
    if (delta) {
      fullText += delta;
      if (onToken) onToken(fullText);
    }
  }
  return fullText.trim();
}
