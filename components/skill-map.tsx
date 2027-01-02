"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KidProfile } from "@/lib/account-types";
import type { GameHistoryItem } from "@/lib/game-types";
import type { LearningSkill, LearningStatus } from "@/lib/learning-types";
import { parentLesson } from "@/lib/parent-links";
import { byNeed, searchSkills } from "@/lib/skill-search";
import { outcome } from "./game-history";
import { testDay } from "./practice/parent-tests";

// How one dot is drawn. A skill that showed up in uploaded work but could not be judged yet
// ("seen") looks different from one that has not shown up at all.
type Tone = Exclude<LearningStatus, "unassessed"> | "seen" | "unseen";
const TONES: Tone[] = ["needs_support", "check_again", "new_to_them", "on_track", "seen", "unseen"];
const LEGEND: Record<Tone, string> = {
  needs_support: "Needs support",
  check_again: "Check again",
  new_to_them: "New to them",
  on_track: "On track",
  seen: "Seen, too soon to say",
  unseen: "Not seen yet",
};
// The words after each count at the top of the map, which double as the key to the dots.
const COUNTED: Record<Tone, string> = {
  needs_support: "need support",
  check_again: "to check again",
  new_to_them: "new to them",
  on_track: "on track",
  seen: "seen, too soon to say",
  unseen: "not seen yet",
};
const ALWAYS: Tone[] = ["needs_support", "on_track", "unseen"];
const SUBJECTS = [
  { key: "math", label: "Math" },
  { key: "ela", label: "Reading and writing" },
] as const;

type Area = {
  key: string;
  name: string;
  subject: LearningSkill["subject"];
  skills: LearningSkill[];
  counts: Record<Tone, number>;
};

function tone(skill: LearningSkill): Tone {
  if (skill.status !== "unassessed") return skill.status;
  return skill.evidence?.length || skill.practiceTests?.length ? "seen" : "unseen";
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

const ANSWERED: Record<string, string> = { correct: "Right", incorrect: "Not right" };

/** One question from uploaded work and how it went. null when the page had no words to show for it. */
function evidenceLine(value: unknown): { question: string; answer: string } | null {
  const row = (value ?? {}) as { question?: unknown; correctness?: unknown };
  if (typeof row.question !== "string" || !row.question.trim()) return null;
  return { question: row.question.trim(), answer: ANSWERED[String(row.correctness)] ?? "Not checked" };
}

function buildAreas(skills: LearningSkill[]): Area[] {
  const byKey = new Map<string, Area>();
  for (const skill of skills) {
    const name =
      skill.area ||
      (skill.subject === "math" ? "More math" : "More reading and writing");
    const key = `${skill.subject}:${name}`;
    let area = byKey.get(key);
    if (!area) {
      area = {
        key,
        name,
        subject: skill.subject,
        skills: [],
        counts: { needs_support: 0, check_again: 0, new_to_them: 0, on_track: 0, seen: 0, unseen: 0 },
      };
      byKey.set(key, area);
    }
    area.skills.push(skill);
    area.counts[tone(skill)] += 1;
  }
  const areas = [...byKey.values()];
  for (const area of areas)
    area.skills.sort(
      (a, b) =>
        TONES.indexOf(tone(a)) - TONES.indexOf(tone(b)) ||
        // The biggest need comes first.
        (tone(a) === "needs_support" ? byNeed(a, b) : 0),
    );
  // Biggest areas first, so the map keeps the same shape from visit to visit.
  return areas.sort(
    (a, b) => b.skills.length - a.skills.length || a.name.localeCompare(b.name),
  );
}

/** The area with the most to say: a need comes first, and math before reading. null when nothing has shown up yet. */
function telling(areas: Area[]) {
  for (const wanted of ["needs_support", "check_again", "new_to_them", "on_track", "seen"] as const)
    for (const subject of SUBJECTS) {
      const found = areas.find((area) => area.subject === subject.key && area.counts[wanted] > 0);
      if (found) return found.key;
    }
  return null;
}

function areaNote(area: Area) {
  const parts = [plural(area.skills.length, "skill", "skills")];
  if (area.counts.needs_support)
    parts.push(
      `${area.counts.needs_support} ${area.counts.needs_support === 1 ? "needs" : "need"} support`,
    );
  if (area.counts.check_again) parts.push(`${area.counts.check_again} to check again`);
  if (area.counts.new_to_them) parts.push(`${area.counts.new_to_them} new to them`);
  if (area.counts.on_track) parts.push(`${area.counts.on_track} on track`);
  if (area.counts.seen) parts.push(`${area.counts.seen} seen`);
  return parts.join(" · ");
}

// Why a skill has its status when that is not plain from the uploaded evidence alone. A gap closes only
// after the skill is shown on two different days, so a skill that needs support says how far along it is.
function reason(skill: LearningSkill, name: string) {
  const needed = skill.shownDaysNeeded ?? 2;
  if (skill.status === "check_again")
    return (skill.missed ?? 1) > 1
      ? `So far, ${name} got ${skill.gotRight ?? 0} of these right and missed ${skill.missed}. The latest miss came on its own, so this isn’t marked as a gap. It clears as ${name} gets more of these right.`
      : `${name} missed one of these. It could be a slip, so this isn’t marked as a gap. It clears as ${name} gets more of these right.`;
  if (skill.status === "new_to_them")
    return `${name} said “I haven’t learned this yet.” That’s okay. A short lesson or the tip below is a good first step.`;
  if (skill.status === "needs_support") {
    const shown = skill.shownDays ?? 0;
    return shown > 0
      ? `Shown right on ${shown} of the ${needed} different days it takes to be back on track.`
      : skill.checkedFor
        ? `The last round of a game on this was hard for ${name}. “${skill.checkedFor.name}” builds on it, so this comes first.`
        : null;
  }
  if (skill.status !== "on_track") return null;
  const days = skill.closedGap ? (skill.shownDays ?? needed) : (skill.strongPlays ?? 0);
  if (skill.basis === "play") {
    const play = `the last round was right on the first try, with no hints, in ${days > 1 ? `games on ${days} different days` : "a game"}`;
    return skill.closedGap
      ? `Earlier work showed a gap. Since then, ${play}.`
      : `In play, ${play}.`;
  }
  if (!skill.closedGap) return null;
  return skill.basis === "mixed"
    ? `Earlier work showed a gap. Since then, it was shown right on ${days} different days, in newer work and in games done well without hints.`
    : `Earlier work showed a gap. Newer schoolwork and practice tests showed it right on ${days} different days.`;
}

function SkillCard({
  skill,
  games,
  kidId,
  name,
  onTest,
}: {
  skill: LearningSkill;
  games: GameHistoryItem[];
  kidId: string;
  name: string;
  onTest: (id: string) => void;
}) {
  const shown = tone(skill);
  const played = games.filter(
    (game) => game.targetSkill?.id === (skill.subskillId || skill.id),
  );
  const open = shown !== "unseen";
  const why = reason(skill, name);
  const tests = skill.practiceTests ?? [];
  // The newest miss came from a practice test: say which one, instead of what an older page showed.
  const noticed = skill.practiceNoticed
    ? `On a practice test on ${testDay(skill.practiceNoticed.at)}, ${name} got ${skill.practiceNoticed.right} of ${skill.practiceNoticed.asked} right${skill.practiceNoticed.notLearned ? ` and said ${skill.practiceNoticed.notLearned} ${skill.practiceNoticed.notLearned === 1 ? "was" : "were"} new` : ""}.`
    : skill.observedPattern;
  const worked = (skill.evidence ?? []).map(evidenceLine).filter((line) => line !== null);
  const based = tests.length + worked.length;
  return (
    <article className={`skill-card skill-card-${skill.status}`} data-skill={skill.id}>
      <span className={`skill-status skill-${skill.status}`}>
        {LEGEND[shown]}
      </span>
      <h4>{skill.name}</h4>
      <code>{skill.commonCoreCode}</code>
      {skill.status === "on_track" && skill.lastShownAt && (
        <p className="skill-last">Last shown right {testDay(skill.lastShownAt)}</p>
      )}
      {open && (
        <div className="skill-story">
          {skill.workingOnFirst && (
            <div className="skill-story-block skill-story-first">
              <h5>What comes first</h5>
              <p>Working on “{skill.workingOnFirst.name}” first, since “{skill.name}” builds on it.</p>
            </div>
          )}
          {why && (
            <div className="skill-story-block skill-story-why">
              <h5>
                {skill.status === "on_track"
                  ? "Why it is on track"
                  : skill.status === "needs_support"
                    ? (skill.shownDays ?? 0) > 0 ? "On the way back" : "How we know"
                    : "What this means"}
              </h5>
              <p>{why}</p>
            </div>
          )}
          {noticed && (
            <div className="skill-story-block skill-story-noticed">
              <h5>
                {skill.status === "on_track"
                  ? "What we noticed earlier"
                  : "What we noticed"}
              </h5>
              <p>{noticed}</p>
            </div>
          )}
          {skill.homeTip && skill.status !== "on_track" && (
            <div className="skill-story-block skill-story-try">
              <h5>Try at home</h5>
              <p>{skill.homeTip}</p>
            </div>
          )}
          {skill.lessons && skill.lessons.length > 0 && (
            <div className="skill-story-block skill-story-played">
              <h5>Lessons</h5>
              {skill.lessons.map((lesson) => (
                <p key={lesson.id}>
                  <Link href={parentLesson(kidId, lesson.id)} prefetch={false}>
                    {lesson.title}
                  </Link>
                  . {lesson.watchedAt ? `Watched ${testDay(lesson.watchedAt)}` : "Not watched yet"}.
                </p>
              ))}
            </div>
          )}
          {played.length > 0 && (
            <div className="skill-story-block skill-story-played">
              <h5>Played</h5>
              {played.map((game) => (
                <p key={game.id}>
                  {game.title}. {outcome(game)}.
                </p>
              ))}
            </div>
          )}
          {skill.parentExplanation && (
            <p className="skill-about">
              <strong>What this skill is:</strong> {skill.parentExplanation}
            </p>
          )}
          {based > 0 && (
            <details className="gap-details" open={tests.length > 0 && skill.status !== "on_track" && skill.status !== "unassessed"}>
              <summary>What this is based on ({based})</summary>
              {tests.map((test) => (
                <p key={test.testId}>
                  <button type="button" className="skill-test-link" onClick={() => onTest(test.testId)}>
                    Practice test, {testDay(test.at)}: {test.right} of {test.asked} right
                    {test.notLearned ? `, ${test.notLearned} new to them` : ""}
                  </button>
                </p>
              ))}
              {worked.map((line, index) => (
                <p key={index}>
                  {line.question} <strong>{line.answer}</strong>
                </p>
              ))}
            </details>
          )}
        </div>
      )}
    </article>
  );
}

export function SkillMap({
  kidId,
  focus,
  onTest,
  profile,
  skills,
  games,
  onUpload,
  onCheckUp,
}: {
  kidId: string;
  // A skill to open the map on, from a practice test.
  focus?: string | null;
  onTest: (id: string) => void;
  profile: KidProfile;
  skills: LearningSkill[];
  games: GameHistoryItem[];
  onUpload: () => void;
  // Opens the page a check-up is sent from. Left out for a grade that has none.
  onCheckUp?: () => void;
}) {
  const areas = useMemo(() => buildAreas(skills), [skills]);
  // Open on the area that has something to say, if any does.
  const first = useMemo(() => telling(areas), [areas]);
  const [chosen, setChosen] = useState<string | null>(
    () => (focus && areas.find((area) => area.skills.some((skill) => skill.id === focus))?.key) || null,
  );
  const [shownSubject, setShownSubject] = useState<LearningSkill["subject"] | null>(null);
  const [query, setQuery] = useState("");
  // The dot that was tapped, ringed on the map while its card is on show.
  const [dot, setDot] = useState<string | null>(focus ?? null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focus) panel.current?.querySelector(`[data-skill="${CSS.escape(focus)}"]`)?.scrollIntoView({ block: "center" });
  }, [focus]);
  function pick(key: string, tapped?: string) {
    setChosen(key);
    setQuery("");
    setDot(tapped ?? null);
    setShownSubject(areas.find((area) => area.key === key)?.subject ?? null);
    // The skills are listed under the map, so bring them into view after a tap: the tapped dot's own card or line.
    requestAnimationFrame(() => {
      const card = tapped && panel.current?.querySelector(`[data-skill="${CSS.escape(tapped)}"]`);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      (card || panel.current)?.scrollIntoView({ behavior: still ? "instant" : "smooth", block: card ? "center" : "start" });
    });
  }
  /** The other subject comes up with its own area open under it, so the two never tell about different subjects. */
  function turnTo(next: LearningSkill["subject"]) {
    setShownSubject(next);
    if (!picked || picked.subject === next) return;
    const there = areas.filter((area) => area.subject === next);
    setChosen(telling(there) ?? there[0].key);
    setDot(null);
  }
  const pickedKey =
    chosen && areas.some((area) => area.key === chosen) ? chosen : first;
  const picked = areas.find((area) => area.key === pickedKey) || null;
  // One subject at a time, math or reading: the one that was asked for, or else the one the open area is on.
  const subject = shownSubject ?? picked?.subject ?? areas[0]?.subject ?? "math";
  const wall = areas.filter((area) => area.subject === subject);
  const totals = TONES.map((item) => ({ item, count: wall.reduce((sum, area) => sum + area.counts[item], 0) }));
  const search = query.trim();
  const found = useMemo(() => (search ? searchSkills(skills, search) : null), [skills, search]);
  const matches = found?.matches ?? [];
  const name = profile.firstName;
  // A dot with nothing to tell yet has no card: the list of those skills opens on it instead.
  const waiting = picked?.skills.find((skill) => skill.id === dot && tone(skill) === "unseen")?.id;

  return (
    <div className={`skill-map${search ? " is-searching" : ""}`}>
      {/* The map: a row of dots for each area, one dot for every skill in it. */}
      <section className="skill-wall">
        <div className="skill-wall-head">
          <div>
            <h1>One dot for every skill</h1>
            <p>A dot fills in when {name}’s schoolwork or a practice test shows that skill. Tap a dot to read about it.</p>
          </div>
          <label className="learning-filter">
            <span className="sr-only">Find a skill</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a skill, like times tables"
            />
          </label>
        </div>
        <div className="skill-wall-row">
          <div className="skill-subjects" role="group" aria-label="Subject">
            {SUBJECTS.filter((item) => areas.some((area) => area.subject === item.key)).map((item) => {
              // A need in the other subject is never out of sight.
              const needs = areas.reduce((sum, area) => sum + (area.subject === item.key ? area.counts.needs_support : 0), 0);
              return (
                <button key={item.key} type="button" aria-pressed={subject === item.key} onClick={() => turnTo(item.key)}>
                  {item.label}
                  {needs > 0 && (
                    <em>
                      {needs}
                      <span className="sr-only"> {needs === 1 ? "needs" : "need"} support</span>
                    </em>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        {/* How many of each, right above the dots, so it is the key to them too. */}
        <dl className="portal-stats" aria-label="Skill picture">
          {totals.filter(({ item, count }) => count > 0 || ALWAYS.includes(item)).map(({ item, count }) => (
            <div key={item} className={`portal-stat portal-stat-${item}`}>
              <dt>{item === "needs_support" && count === 1 ? "needs support" : COUNTED[item]}</dt>
              <dd>
                <i className={`skill-dot skill-dot-${item}`} aria-hidden="true" />
                {count}
              </dd>
            </div>
          ))}
        </dl>
        <div className="skill-area-grid">
          {wall.map((area) => (
            <button
              type="button"
              key={area.key}
              className={`skill-area${area.counts.needs_support ? " skill-area-needs" : ""}`}
              aria-pressed={!search && picked?.key === area.key}
              // A tap on one dot opens that skill. Anywhere else on the row, and from the keyboard, it opens the area.
              onClick={(event) => pick(area.key, (event.target as Element).closest<HTMLElement>("[data-dot-of]")?.dataset.dotOf)}
            >
              <span className="skill-area-name">{area.name}</span>
              <span className="skill-dots" aria-hidden="true">
                {area.skills.map((skill) => (
                  // The space around a dot belongs to it, so a small dot is still easy to hit.
                  <span key={skill.id} className="skill-dot-spot" data-dot-of={skill.id} title={skill.name}>
                    <i className={`skill-dot skill-dot-${tone(skill)}${dot === skill.id && picked?.key === area.key ? " skill-dot-open" : ""}`} />
                  </span>
                ))}
              </span>
              <span className="skill-area-note">{areaNote(area)}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="skill-map-body">
        <aside className="skill-map-panel" aria-live="polite" ref={panel}>
          {search ? (
            <>
              <p className="portal-eyebrow">Search</p>
              <h3>
                {!matches.length
                  ? `Nothing called “${search}” here.`
                  : found?.exact
                    ? `${plural(matches.length, "skill", "skills")} for “${search}”`
                    : `Closest to “${search}”`}
              </h3>
              {matches.length < 3 && (
                <>
                  <p>{matches.length ? "Not what you meant? These areas are a good place to look:" : "It may be in another grade, or have another name. These areas are a good place to look:"}</p>
                  <div className="skill-search-areas">
                    {(found?.areas ?? []).map((area) => (
                      <button
                        type="button"
                        key={area}
                        className="button secondary"
                        onClick={() => pick(areas.find((item) => item.name === area)!.key)}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="skill-list">
                {matches.slice(0, 30).map((skill) => (
                  <SkillCard key={skill.id} skill={skill} games={games} kidId={kidId} name={name} onTest={onTest} />
                ))}
              </div>
              {matches.length > 30 && (
                <p>Showing the first 30. Keep typing to narrow it down.</p>
              )}
            </>
          ) : picked ? (
            <>
              <p className="portal-eyebrow">
                {
                  SUBJECTS.find((subject) => subject.key === picked.subject)
                    ?.label
                }{" "}
                · {picked.skills.length - picked.counts.unseen} of{" "}
                {picked.skills.length} seen
              </p>
              <h3>{picked.name}</h3>
              {picked.counts.unseen === picked.skills.length && (
                <p>
                  None of these has shown up in {name}’s schoolwork or practice
                  tests yet, so there is nothing to say either way. Upload a page
                  that covers this area, or send a practice test, and the dots
                  will start to fill in.
                </p>
              )}
              <div className="skill-list">
                {picked.skills
                  .filter((skill) => tone(skill) !== "unseen")
                  .map((skill) => (
                    <SkillCard key={skill.id} skill={skill} games={games} kidId={kidId} name={name} onTest={onTest} />
                  ))}
              </div>
              {picked.counts.unseen > 0 && (
                <details
                  className="skill-rest"
                  key={`${picked.key}:${waiting ?? ""}`}
                  open={!!waiting || picked.counts.unseen === picked.skills.length}
                >
                  <summary>
                    {plural(picked.counts.unseen, "skill", "skills")} not seen
                    yet
                  </summary>
                  <ul>
                    {picked.skills
                      .filter((skill) => tone(skill) === "unseen")
                      .map((skill) => (
                        <li key={skill.id} data-skill={skill.id} className={waiting === skill.id ? "skill-rest-open" : undefined}>
                          {skill.name} <code>{skill.commonCoreCode}</code>
                        </li>
                      ))}
                  </ul>
                </details>
              )}
            </>
          ) : (
            <>
              <p className="portal-eyebrow">Getting started</p>
              <h3>Nothing has shown up yet.</h3>
              <p>
                Upload a worksheet, quiz or any schoolwork. Sidekick reads it,
                finds the skills on the page, and fills in their dots. Tap any
                area to see the skills in it.
              </p>
              <button
                type="button"
                className="button primary"
                onClick={onUpload}
              >
                Upload {name}’s work
              </button>
              {onCheckUp ? (
                <p className="skill-start-other">
                  Nothing to upload? <button type="button" className="skill-test-link" onClick={onCheckUp}>Send a check-up on the whole grade</button>
                </p>
              ) : null}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
