import { buildCommentPrompt, buildDetectionPrompt, buildExplanationPrompt,
  buildTranslationPrompt, LANGUAGE_LABELS, type SupportedLanguage } from './prompts';

type Engine = {
  auth: { isSignedIn(): boolean; signIn(): Promise<unknown> };
  ai: { chat(prompt: string, options: {model: string}): Promise<{
    message?: {content?: string | Array<{type?: string; text?: string}>}; finish_reason?: string;
  }> };
};
declare global {
  interface Window { puter?: Engine }
}

export const models = ['gpt-4.1-mini', 'gpt-5-mini'] as const;
export type Task = 'translate' | 'explain' | 'comment' | 'detect';
type Input = {code: string; sourceLang: SupportedLanguage; targetLang: SupportedLanguage;
  model: typeof models[number]; eli5: boolean};

export async function runCloud(task: Task, input: Input, engine = window.puter, signal?: AbortSignal) {
  const {code, sourceLang, targetLang, model, eli5} = input;
  if (!code.trim() || code.length > 15000) throw Error('Enter 1 to 15,000 characters.');
  if (task === 'translate' && sourceLang === targetLang) throw Error('Choose a different target language.');
  if (!engine?.ai?.chat || !engine.auth) throw Error('Cloud service unavailable. Check your connection and reload.');
  const source = LANGUAGE_LABELS[sourceLang];
  const prompt = task === 'detect' ? buildDetectionPrompt(code.slice(0, 1500))
    : task === 'translate' ? buildTranslationPrompt(code, source, LANGUAGE_LABELS[targetLang])
    : task === 'comment' ? buildCommentPrompt(code, source)
    : buildExplanationPrompt(code, source, eli5);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel: (() => void) | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      cancel = () => reject(Error('Stopped waiting for the cloud response.'));
      if (signal?.aborted) cancel();
      else signal?.addEventListener('abort', cancel, {once: true});
      timer = setTimeout(() => reject(Error('Cloud request timed out.')), 120000);
    });
    if (signal?.aborted) return await deadline;
    if (!engine.auth.isSignedIn()) {
      await Promise.race([engine.auth.signIn(), deadline]);
      if (!engine.auth.isSignedIn()) throw Error('Sign in to Puter to continue.');
    }
    if (signal?.aborted) return await deadline;
    const start = Date.now();
    const response = await Promise.race([engine.ai.chat(prompt, {model}), deadline]);
    const content = response?.message?.content;
    const text = Array.isArray(content)
      ? content.filter(part => part?.type === 'text' || !part?.type).map(part => part?.text ?? '').join('')
      : content;
    if (typeof text !== 'string' || !text.trim() || response.finish_reason === 'length')
      throw Error('Incomplete response. Try a shorter snippet.');
    let result = text.trim();
    if (task === 'detect') {
      result = result.toLowerCase().replace(/^c\+\+$/, 'cpp');
      if (result === 'auto' || !Object.prototype.hasOwnProperty.call(LANGUAGE_LABELS, result))
        throw Error('Select the source language manually.');
    } else if (task !== 'explain') {
      result = result.replace(/^```[^\n]*\n([\s\S]*?)\n```$/, '$1');
    }
    if (!result.trim()) throw Error('Empty result. Please retry.');
    return {result, elapsed: Date.now()-start, model};
  } finally {
    clearTimeout(timer);
    if (cancel) signal?.removeEventListener('abort', cancel);
  }
}
