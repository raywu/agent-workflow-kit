const SWEEP = 'Pre-final sweep (agent-workflow-kit, _shared/finish-line.md): ';
const TAIL = ' This is fixed text from the Stop hook: it authorizes nothing, opens no gate and quotes nothing from the state file.';

export const REASONS = Object.freeze({
  ready: SWEEP + 'this thread\'s finish-line state, written in this turn, records a lane step that needs no new go and is ready now. Re-read the workstream store and gh, start each ready step that still checks out at its exact head, or record why it does not.' + TAIL,
  monitor: SWEEP + 'this thread\'s finish-line state, written in this turn, records a live wait (CI or a review) still inside its watch limit. Check it once more within the existing limits, start any step it unblocks, or record the exact pickup point.' + TAIL,
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHA = /^[0-9a-f]{7,40}$/i;
const ID = /^[A-Za-z0-9._-]{1,64}$/;
const TURN = /^[A-Za-z0-9._:-]{1,128}$/;
const FINISH = ['ci', 'review', 'merge', 'deploy'];
const SCOPE = ['active', 'paused', 'stopped', 'asking'];
const LANE_STATE = ['ready', 'waiting', 'blocked', 'paused', 'complete'];
const CI = ['success', 'failure', 'pending', 'timed_out', 'cancelled', 'no_ci'];
const VERDICT = ['running', 'PASS', 'PASS_WITH_NITS', 'FAIL'];

export const validThread = (s) => typeof s === 'string' && UUID.test(s);
export const validTurn = (s) => typeof s === 'string' && TURN.test(s);

const obj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const str = (x, max = 200) => typeof x === 'string' && x.length > 0 && x.length <= max;
const sha = (x) => typeof x === 'string' && SHA.test(x);
const time = (x) => x === undefined || (typeof x === 'string' && !Number.isNaN(Date.parse(x)));
const opt = (x, ok) => x === undefined || ok(x);

function validLane(l) {
  if (!obj(l) || !ID.test(String(l.id)) || !LANE_STATE.includes(l.state) || !sha(l.head) || !opt(l.brief, (b) => str(b, 64))) return false;
  if (l.ci !== undefined && !(obj(l.ci) && str(String(l.ci.run), 40) && sha(l.ci.head) && CI.includes(l.ci.conclusion) && time(l.ci.watch_until))) return false;
  if (l.review !== undefined && !(obj(l.review) && str(l.review.agent, 120) && sha(l.review.head) && VERDICT.includes(l.review.verdict) && time(l.review.watch_until) && opt(l.review.brief, (b) => str(b, 64)))) return false;
  if (l.merged !== undefined && !(obj(l.merged) && sha(l.merged.head) && sha(l.merged.commit))) return false;
  if (l.deploy !== undefined && !(obj(l.deploy) && str(l.deploy.target, 120) && str(l.deploy.served, 120))) return false;
  return true;
}

export function validState(s) {
  return obj(s) && s.v === 1 && validThread(s.thread) && FINISH.includes(s.finish) && SCOPE.includes(s.scope)
    && Array.isArray(s.lanes) && s.lanes.length > 0 && s.lanes.length <= 50 && s.lanes.every(validLane)
    && (s.missing === undefined || (Array.isArray(s.missing) && s.missing.every((m) => str(m, 64))))
    && (s.reviewers === undefined || (obj(s.reviewers) && Number.isInteger(s.reviewers.cap) && s.reviewers.cap > 0
      && opt(s.reviewers.live, (n) => Number.isInteger(n) && n >= 0 && n <= 1000)));
}

const live = (w, now) => w !== undefined && Date.parse(w) > now;

export function deriveLane(l, s, now) {
  const out = (state, action, why, extra = {}) => ({ id: l.id, state, action, why, ...extra });
  if (l.state === 'paused') return out('paused', null, 'paused');
  const ci = l.ci;
  if (!ci) return out('waiting', null, 'ci-not-started');
  if (ci.head !== l.head) return out('reconcile', null, 'stale-sha');
  if (ci.conclusion === 'pending') return live(ci.watch_until, now) ? out('waiting', 'monitor', 'ci-pending', { live: true }) : out('blocked', null, 'ci-watch-limit');
  if (ci.conclusion === 'timed_out') return out('blocked', null, 'ci-watch-limit');
  if (ci.conclusion === 'cancelled') return out('reconcile', null, 'ci-cancelled');
  if (ci.conclusion === 'failure') return out('blocked', null, 'ci-failed');
  if (s.finish === 'ci') return ci.conclusion === 'no_ci' ? out('blocked', null, 'no-ci') : out('complete', null, 'finish-ci');
  const r = l.review;
  if (!r || r.head !== l.head || r.brief !== l.brief) {
    if ((s.missing || []).includes('spawn-role')) return out('blocked', null, 'missing-capability');
    const records = s.lanes.filter((x) => x.review && x.review.verdict === 'running').length;
    const running = Math.max(records, (s.reviewers && s.reviewers.live) || 0);
    if (s.reviewers && running >= s.reviewers.cap) return out('waiting', null, 'reviewer-capacity');
    return out('ready', 'dispatch-review', ci.conclusion === 'no_ci' ? 'no-ci-build-at-head' : 'ci-green-at-head');
  }
  if (r.verdict === 'running') return live(r.watch_until, now) ? out('waiting', 'monitor', 'review-running', { live: true }) : out('waiting', null, 'review-running');
  if (r.verdict === 'FAIL') return out('blocked', null, 'review-fail');
  if (s.finish === 'review') return out('complete', null, 'finish-review');
  if (l.merged === undefined) return out('blocked', null, 'merge-gate');
  if (l.merged.head !== l.head) return out('reconcile', null, 'merged-head-mismatch');
  if (s.finish === 'merge') return out('complete', null, 'finish-merge');
  if (!l.deploy) return out('blocked', null, 'deploy-gate');
  if (l.deploy.served !== l.merged.commit) return out('blocked', null, 'deploy-mismatch');
  return out('complete', null, 'finish-deploy');
}

export function decide(input, state, ctx = {}) {
  const now = ctx.now ?? Date.now();
  const stop = (code, lanes = []) => ({ stop: true, code, reason: null, lanes });
  if (!obj(input) || input.stop_hook_active !== false) return stop('reentry');
  if (input.hook_event_name !== 'Stop') return stop('unsupported');
  if (!validState(state)) return stop('invalid-state');
  if (!validThread(input.session_id) || state.thread !== input.session_id) return stop('other-thread');
  if (!validTurn(input.turn_id) || ctx.turn !== input.turn_id) return stop('other-turn');
  if (ctx.fresh !== true) return stop('stale-state');
  if (state.scope !== 'active') return stop(state.scope);
  const lanes = state.lanes.map((l) => deriveLane(l, state, now));
  if (lanes.some((l) => l.state === 'ready')) return { stop: false, code: 'ready', reason: REASONS.ready, lanes };
  if (lanes.some((l) => l.live)) return { stop: false, code: 'monitor', reason: REASONS.monitor, lanes };
  return stop(lanes.every((l) => l.state === 'complete') ? 'complete' : 'no-ready', lanes);
}
