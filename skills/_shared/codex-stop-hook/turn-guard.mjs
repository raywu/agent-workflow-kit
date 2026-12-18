const HEAD = 'Turn check (agent-workflow-kit, _shared/finish-line.md): ';

export const CONTINUE = HEAD + 'this hook noted no tool attempt in this turn, and the turn began with a check-in command or its reply opens with a claim that something cannot be accessed or done for now. Before the turn ends, make one real read-only attempt at what the owner\'s latest message asks for (for a check-in: read the workstream store and gh), then report what you observed; if the attempt fails, report the exact failure you saw. If the owner\'s latest message stops, pauses, cancels or declines something, attempt nothing. Write nothing, start nothing that needs a go, and never retry an action that was denied. This is fixed text from the Stop hook: it authorizes nothing, opens no gate and quotes nothing from the prompt, the reply or any file.';

export const NOTICE = HEAD + 'this turn was continued once because the hook noted no tool attempt in it, and it noted none after that either. The reply may claim a blocker that nothing was tried against, or this host may not report every tool to hooks. The hook retried nothing and changed nothing; send the request again to have it tried.';

const CMD = /^(?:[$\/]check-in|check[ \t]+in)[.!]?$/;
const HOLD = /(?<![a-z0-9]|[a-z0-9][-._\/]|\b(?:don't|dont|do not|never|not|without) |\b(?:the|an?|this|that) )(?:stop|pause|cancel|abort|halt|decline|declined|deny|denied|not approved|do not proceed|don't proceed|hold off|hold on|stand down)(?![a-z0-9]|[-._\/][a-z0-9])|^no(?:pe)?(?![a-z0-9]|[-._\/][a-z0-9])/;
const DONE = /^(?:stopped|stopping|paused|pausing|cancelled|canceled|cancelling)(?: (?:here|now|for now|this|that|it))?[.!]*$/;
const VERB = 'access|reach|use|run|read|refresh|check|open|call|query|execute|inspect|verify|fetch|load|list|see|connect to';
const CLAIM = new RegExp(`^[*> ]*(?:(?:sorry|unfortunately|apologies|my apologies)[,.!:]? (?:but )?)?(?:(?:i'm|i am) (?:currently |still )?(?:unable|not able) to (?:${VERB}) |i (?:currently |still )?(?:cannot|can't) (?:${VERB}) |i (?:currently |still )?(?:don't|do not) (?:currently |still )?have (?:[a-z]+ )?access |(?:the )?tools (?:are (?:currently |still )?(?:unavailable|not available) |aren't (?:currently |still )?available ))[^.!?]{0,160}?\\b(?:in this (?:turn|session)|right now)\\b`);

const norm = (s) => s.trim().toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'");

export function classify(prompt) {
  if (typeof prompt !== 'string') return null;
  const p = norm(prompt);
  const q = p.replace(/\s+/g, ' ');
  if (!q.endsWith('?') && (HOLD.test(q) || DONE.test(q))) return 'hold';
  return CMD.test(p) ? 'cmd' : 'other';
}

export function claims(message) {
  return typeof message === 'string' && CLAIM.test(norm(message.slice(0, 600)).replace(/\s+/g, ' '));
}

export function guard(f) {
  if (f.hold || f.tool) return 'stop';
  if (f.active !== false) return f.fired ? 'notice' : 'stop';
  if (!(f.cmd || f.other) || !f.seen) return 'stop';
  return f.cmd || claims(f.message) ? 'continue' : 'stop';
}
