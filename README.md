# GRD — v0.9 / World Tour
Static K-pop random defense game. GitHub Pages: main / root.

- Game: index.html
- Creator Studio: studio.html — edit groups, members, photos, logos, full-screen debut art and audio; URL or file upload.
- Studio save is browser-local (IndexedDB, same origin). Export catalog.json and commit it at repository root for shared publication; browser-local drafts take precedence. Use only media you have rights to.
- Round clock runs automatically; next wave button unlocks after the field and pending spawns are clear.
- Member upgrades: deterministic Lv.1–8. Group evolution: two identical groups of equal star tier become one next tier (1★ + 1★ → 2★; 2★ + 2★ → 3★). No gold or chance for evolution; drag identical deployed groups together or use evolve button.
- Group-specific gold upgrades: +0 to +7, shared by all copies of that group within the run; member invested gold becomes group-specific upgrade credit. Evolution retains the shared multiplier and credit. Temporary tuning: star attack multipliers 1 / 2.5 / 6.25; gold multiplier 1 + 0.35 × upgrade level.
- First group acquisition per run (including gamble) pauses combat for up to 6.5 seconds with full-screen reveal; skip/Escape resumes. Repeat acquisitions display group logo or name with audio on field for 2.8 seconds without pausing. Unconfigured assets fall back to text; audio requires a valid registered clip and browser playback permission.
- Original SCX-derived wave values and existing game economy are unchanged except group evolution and group upgrades. Full-round balance and live browser QA remain to be done.

## Files
src/data.js — baseline groups and waves; src/catalog.js — shared catalog/storage; src/game.js — game logic; src/visuals.js — field rendering; src/reveal.js and reveal.css — debut effects; src/studio.js — creator controls; src/style.css — UI.

## v0.6 — Loop Arena & Bench
- 6 × 3 board, 18 physical tiles, one idol per tile. All tiles usable from the beginning.
- Stage level 1–6: capacity 8/10/12/14/16/18. Expansion costs 300/500/900/1500/2400 G (total 5600 G). No automatic expansion.
- Casting fills available deployment capacity, then sends new units to an unlimited bench. Bench stacks duplicates, supports sort/filter and horizontal scrolling.
- Drag between field and bench, swap at capacity, move on the field, or merge equal-tier identical groups. Tap a bench unit then a field tile to deploy/swap. Stacked duplicates can evolve using the detail panel.
- Closed clockwise track: enemies loop until killed. Life/leak system removed. Defeat at 60 enemies or a boss exceeding its 75-second individual timer. Final victory requires all 30 batches cleared.
- Existing wave HP/count, reward economy and group investment/evolution retained. Attack ranges adjusted for tile geometry; costs and boss timer provisional. Logic-only test coverage: capacity progression, cap enforcement, swap, bench return, merge, loop, defeat. Live browser QA and full-run balance not yet completed.
- src/controls.js and src/bench.css implement stage controls and bench.

## v0.7 — Spotlight & Balance
- Action dock with one-click and up-to-five normal/group recruits; focus selector, persistent completion count, member collection/selection and one-member-missing alerts.
- General casting costs 1 ticket; 65% missing-member branch (if any), otherwise full pool. Group casting costs 2 tickets for up to 5 members, 1 for 6+; missing-member branch 35% (2–3), 70% (4–5), 88% (6+). All branches can still yield duplicates via the full pool. Gamble costs 5: unconditional 18% one-star, 1.8% two-star, 0.2% three-star, 80% failure.
- Group base damage = 38 × member count^1.28 × limited original-data factor. Deployed duplicate group damage factors, sorted by star then acquisition order: 100%, 72%, 50%, 35%, 27%, 20% thereafter. Shared gold upgrades and deterministic star merges retained.
- Team training: eight levels, +12 percentage points of base attack multiplier each. Costs 1500/2500/4000/6000/8500/11500/15000/19000 G. Late kill/wave gold reduced; original wave HP, timing, 18-slot capacity and three currencies unchanged.
- Nine group-specific song-title-inspired combat skills (no songs bundled); generic skill by role for additional groups. Damage/critical numbers, area bursts, skill labels, boss banners and kill streaks.
- Simulation QA: fixed seeds 21/73/119, automated recruitment/merges/upgrades/expansion, no manual positioning, optional training from R12. Final training-enabled run results: normal 3/3 clears, Davichi-only 0/3 (all R30), gamble 2/3, IZ*ONE-only 3/3, Davichi opening then general at R8 3/3. This is a small tuning sample, not a live playtest or a proof of equal balance. All nine skills, batch purchases, duplicate penalty, training and merge preservation passed logic tests.
- src/balance.js contains tuning and combat skills; src/update.css contains new UI. Existing creator studio assets retained. Deployed browser graphics/audio and mobile touch QA still pending.

## v0.8 — Creator Studio 2.0
- Server-published GRD catalog in Supabase, isolated from ITM content; GRD media bucket and independent administrator allowlist initialized from the existing ITM studio admins.
- Log in with the existing ITM administrator ID/password. Public game reads the latest published catalog on load; reset/new game reloads it. Running games keep their original snapshot. On server errors game falls back to local or bundled data.
- Image/audio upload, crop/preview, group metadata and combat/skill overrides, search, bulk JSON import/export and legacy local catalog migration. Save publishes the full snapshot using a revision check. Media is publicly readable, write access is admin-only. Removing a reference does not automatically delete the stored object.
- Initial catalog: 9 groups. No media rights or assets are assumed. Do not enter passwords in chat or commit secret keys.
- Migration SQL: supabase/grd_creator_studio_v2.sql (already applied to the existing shared project; do not rerun blindly). Database role checks passed in a rolled-back transaction. Real administrator sign-in, upload, crop and browser QA remain to be tested by the owner.

## v0.9 — World Tour
- Run setup: select up to three preferred groups and fill up to twelve from the published catalog; daily mode uses a shared KST-date server-frozen catalog and seeded random pool. Current initial catalog has nine teams; additional groups are managed in Creator Studio.
- Six modes (20/30/40/50 rounds, endless, daily), extended wave progression, six boss patterns, 11 selectable perks after nonfinal bosses, generation/agency/unit synergies, six configured hidden recipes (available only if both parent groups exist in the run pool). Hidden groups are fictional GRD combinations and require two three-star groups.
- Batch/automatic combine and merge, manual and automatic three-star lock, duplicate bench sale, next wave preview, damage totals/average DPS, end lineup, local auto-save/resume, volume controls and optional user-provided BGM, skip seen reveals.
- Independent GRD signup/login via grd-register Edge Function, separate auth namespace and app metadata, private player profile, opt-in unverified public leaderboard. Guest profile and saved games are local; signed-in profiles sync to server, run saves remain local. No permanent combat power from XP. Cosmetic gold border unlocked by a clear.
- Existing ITM login is no longer authorized for GRD editing. Create a GRD account first, then the owner must explicitly authorize that account in private.grd_studio_admins; do not auto-promote a public signup. Infrastructure remains shared, identity/content/permissions are separate.
- Three new migrations have been applied to the shared project. Logic tests cover pool/hidden recipe/synergy/augment, boss damage and summons, modes, deterministic RNG, lock, cast batch, save/restore, profile, daily snapshot and denial of ITM administrator access. Actual signed-in browser upload and full-run game balance are not yet tested. Leaderboard is client-reported, not anti-cheat verified.

## v0.9.1 — Independent display names
- New accounts choose a unique nickname (2–16 Korean/Latin letters, digits, underscore; case-insensitive uniqueness). Existing accounts choose or edit it in Producer Profile. Login ID remains unchanged and is not used as a public display name.
- Scores require the registered nickname; renaming updates previous public scores. The verified owner account has been separately authorized for GRD Studio. SQL role/rename/score tests were rolled back after verification.

## v0.9.2 — Stage Unlocks & Auto Casting
- Physical tile unlocks replace independent free placement: the original automatic placement priority is the unlock order (8/10/12/14/16/18), including the agency augment. Mint tiles are open; gray hatched lock tiles reject placement. Existing saves relocate units from newly locked tiles to open vacancies or the bench if necessary.
- Casting dock has four labeled cards, explicit per-draw/batch costs, current ticket/diamond totals, focus progress, dynamic gamble chance, and a mobile two-column layout.
- Opt-in auto casting for normal/group/gamble (one attempt per 0.8 active real-time seconds, independent of game speed). Waits for tickets and resumes automatically, stops when toggled off, mode change, game end, new run or resumed save. Pauses during dialogs/reveals, dragging, selection popup, and hidden tab. Automatic casts preserve current unit selection; targeted diamond casting remains manual.
- Logic tests passed for unlock tiers, locked-slot rejection, old save migration, agency unlock, capacity swap, all three auto casting modes, ticket limits, pause guards and selection retention. Browser visual QA not yet performed.

## Native desktop preview — NEON ENCORE
A separate real Java client is under [native/](native/README.md). The existing Pages game and Creator Studio remain unchanged. Native desktop artifacts are built by the Native desktop workflow; feature parity and mobile release are not yet complete.

## v0.9.3 — NEON ENCORE (web)
The browser edition is the primary GRD game. JavaScript/Canvas 2D and CSS deliver the new navy/mint concert arena, dimensional stage tiles, animated beams and track lighting, high-DPI rendering (up to 2x), portrait frames, combat sparks, and redesigned lobby, HUD, casting, bench, dialogs and reveal presentation. Existing game rules, accounts, studio and save data are unchanged; all existing DOM IDs and inline action bindings were retained. The separate native prototype is archived in native/ for reference, not required for playing GRD. Renderer smoke test covered high-DPI resizing, selected/dragging units, open/locked tiles, enemies and effects using a mock Canvas context; live device visual QA is separate.

## v0.9.4 — Viewport-first combat UI
Casting is permanently visible at the top of the right column on desktop (two-column button cards), independent of the collection/log tab. Selected unit actions are below casting; board, wave controls, stage expansion and bench occupy the left column. Desktop layout uses viewport height, with an independently scrolling side panel and an aspect-ratio-preserving board fitted into the remaining space. Mobile stacks casting immediately after the board and wave controls, before bench and unit details. Automatic casting/combining/evolution/lock controls are together. Canvas backing resolution uses actual CSS size × DPR × 1.35, rounded up to quarter scale and capped at 3× logical dimensions; excessive glow was reduced. All 109 prior IDs and 53 inline event bindings preserved. Resolution and markup checks passed; actual browser/device QA is separate.

## v0.10 — ENCORE EVOLUTION
- First-run contextual guidance, first round starts manually after at least one deployed unit. Subsequent waves remain automatic.
- Opt-in automation: focus/all/custom auto combination, protected target materials; vacant/power/synergy deployment, locked units preserved. Auto evolution remains optional.
- HARD/HELL/ENDLESS: MYTHIC ascension from R20 (3-star group, 8,000 G or 6,500 G for hidden, 3 diamonds), personal mastery from R25 (up to +8). Hidden creation inherits 35% of each parent's paid/inherited group enhancement investment once per parent per run; mythic units are not consumed in hidden recipes. Existing save schema is migrated with defaults.
- 40 augments (common/rare/legend), six special enemy archetypes with distinct mechanics and art, revised boss warning effects, duplicate penalties, difficulty curves and late economy. Current leaderboard remains client-reported; historical scores from prior rules are not directly comparable.
- Original SVG venue, portrait frame and enemy atlases, PixiJS 8.14.3 WebGL sprite/particle layer loaded asynchronously from pinned CDN, Canvas HD fallback uses the same artwork. Existing studio media, independent accounts, browser play and viewport-first layout remain. No shortcut/context-menu/fullscreen changes.
- Logic checks passed; initial Normal trials 11/15 clears, after higher-mode retuning HARD 3/3, HELL 2/3 and ENDLESS R52–56 (default 9-group catalog; mocked presentation, scripted strategy). Live GPU/browser testing is a separate check.

## Creator Studio 2.1
- Reusable generation, agency and country dropdown choices, with add dialogs. Extra choices persist in catalog metadataOptions after normal public save; existing group values are preserved.
- One-click combat/skill recommendations use the same base attack, interval, range and default skill profiles as the game. Type-specific fields and descriptions follow actual combat behavior; reset restores automatic defaults. No balance changes or catalog publication by the code update itself.

## v0.11 / Season 02
Manual group ultimates, quality settings, three arena skins, mobile detail sheet, explicit cloud save/restore and IndexedDB migration, Season 02 score namespace, Studio 3.0 CSV import and catalog audit, custom hidden recipes/synergy pairs and ultimate controls. Legacy rankings remain available. The balance audit is a base-stat/expected recruitment model, not a full wave simulation. Cloud saves are explicit snapshots (not simultaneous multiplayer sync).

## v0.11.2 — Premium venue and art direction
A real orthographic Three.js stadium with modeled trusses, audience, stage platforms, LED rails, PBR materials and baked high-resolution texture; three venue skins retain exact existing collision and placement geometry. Temporary WebGL rendering is disposed after baking; low quality and missing WebGL/CDN use the previous Canvas art. Original crest, concert key visual and unified UI art. No gameplay or account changes.

### v0.11.3 — Baked venue delivery
All three 1800×840 WebP renders are included as local game assets; quality settings downsample the same art instead of dropping it. Three.js is only an optional fallback when the local asset is absent. The regular art regression runs with external requests blocked. Set GRD_BAKE=1 to test the original scene generator.

## v0.12 Season 03 — Board-only economy
No bench; recruitment requires an open slot, including automatic, batch, gamble and diamond selection. Start 1,600G; normal 100G, group 100–200G, gamble 500G, base member resale 50G. Diamonds remain special currency. Prior saves convert only after confirmation; excess units settle at sale value and converted runs are excluded from new rankings. Ten-second first wave, hover stats, radial actions, sell zone, original synthesized music/SFX and independent audio toggles, automatic portrait crop with drag/wheel. No third-party NCS recordings bundled. Existing logo and full-screen reveal artwork retain original aspect ratio.

### v0.12.1 — Performance icons and quick repeat reveal
All 40 performance augments now have individual SVG pictograms, with rarity, title and effect in vertical order. Repeated group debut flash lasts 450ms (was 2.8s); only the initial 6.5s cinematic plays the registered debut track and owns the simulation pause.

### v0.12.2 — Battle polish
Removed targeted group casting (including automation); normal, gamble and diamond choice remain. Contract perk now increases missing-member probability. Repeat debut 300ms, logo only, first debut audio uses game BGM volume. Added group rank impact, role/skill/ultimate SFX, auto ultimate, wordmark, stable radial buttons, and coordinate-based drag merge. Existing locked cards remain protected. Season 03 stays active.

### v0.12.3 — Member recasting
Spend the normal casting cost to replace an unlocked member with a different random member in the same slot, even on a full board. Standard missing-member draw weighting remains. No sale refund; level and invested gold reset (confirmation for upgraded members). Group units and locked members cannot be recast. Radial menu center remains clear for dragging.

### v0.12.4 — Clean battle layout
Korean wordmark (걸/랜/디 in champagne), equal start/resume buttons, currency and round counters directly above the board, speed/next wave/stage expansion directly below. Removed redundant decorative labels and duplicate casting balances. Account/settings enlarged in header; Studio link at lower right. Local automatic saves unchanged; safe return to lobby remains in settings. Empty ultimate hint removed.

### v0.12.5 — Gold tuning and optional focus
Gamble 400G; ordinary and member recasting stay 100G. Member upgrades: 100/200/400/650/1000/1500/2200 G. Expansion: 300/600/1100/2000/3500 G. Team training: 1500/2500/3500/5000/6500/8500/11000/14000 G. MYTHIC mastery: 3500/5000/7000/9500/12500/16000/20000/25000 G. Starting gold, group upgrades, evolution, ascension, sale and income rules unchanged. New runs start without a focus; clearing the target is allowed, focus-only automation waits, all/custom automation works, selection casting can use the full group list, and the center augment is not newly offered without a focus. Resumed runs preserve valid existing targets and historical paid costs. Season 03 retained; results before/after tuning may differ. Live browser and full-run balance verification remain separate.

### v0.12.6 — Integrated battle UI
One battle surface on desktop and mobile, without a permanent sidebar. Wallet and round directly above compact wave HUD and timer; battlefield, speed/expansion, ultimate, focus selector, four casting buttons and utility bar follow in one column. Group/focus/automation/log panels open on demand, with existing radial unit actions and detail dialog retained. Mobile duplicate dock is hidden; landscape also uses the unified layout. Existing engine, cost tuning, save schema, account and catalog behavior unchanged. Original main IDs retained; updated desktop/mobile regression scenarios. Browser/device QA remains to be run.

### v0.12.7 — 30-group roster / eight-group runs
New games use the 30 release groups, up to three player-selected and seeded role-aware random selections to reach eight. Daily uses the same eight-team rule; previous saves retain their original pool. Current membership data includes the nine-member 2026 I.O.I reunion, five-member fromis_9, six-member izna, four-member BESTie reunion, six-member GFRIEND and four-member tripleS AAA. Hiatus members remain included if still members. Existing published IVE record and media retained; only fallback skill display name changed to Looks Can Kill, with existing mechanics unchanged. All other groups use the existing six skill and six ultimate mechanics, individual coefficients, role, color and FX preset; no invented ally HP or unsupported effects. Existing matching media links preserved. New media must be supplied via Creator Studio. Game and Studio overlay the release roster on the older cloud catalog without overwriting the published database. Season 03 retained, so previous balance differs. Numerical tuning is provisional pending full-run simulation.

### v0.12.8 — Stage-side lineup and operations
Compact role-grouped lobby (alphabetical within actual combat role categories), no search/count/cloud buttons, new CSS stage-light banner. Member cards show group names. The left rail lists active groups, material progress, completed copies, member expansion, selection casting, combination and toggleable focus stars. Right rail exposes auto casting, combine, evolve, lock, ultimate, team training and detailed automation. Wider desktop board layout keeps side rails outside the interactive canvas; narrow screens stack rails under battle controls. Single-line live ticker replaces the visible log menu; existing saved logs and hidden recipe access remain. Existing catalog, media, combat and economy unchanged. Browser QA still required.

### v0.12.9 — Control specialization
Five control groups have individual basic slows, skill/ultimate slow strengths and durations or movement stuns. Strongest active slow wins; durations are independent. Stun is movement-only and has 2.5s post-stun immunity (7s on bosses); boss stun duration ×0.35, slow strength ×0.5 and slow duration ×0.6. TWICE's ultimate adds local slow to its existing damage; KiiiKiii's adds global slow to its existing burn. Gold, dealer data, IVE, names and media unchanged. Legacy slow-only saves remain supported. Logic checks passed; full-wave balance and browser QA pending.

### v0.13.0 — Dealer specialization
Lobby shows live selected-team count and the eight-team composition rule; daily mode shows its fixed shared pool. Fifteen non-IVE dealer signatures added: boss bonus on attacks, double/triple-hit skills, per-target focus, narrow/large splash, alternating attack modes, capped chain damage, non-stacking per-source skill DOT, capped attack acceleration/growth, steady speed, armor mitigation bypass on skill, and differentiated critical profiles. IVE retains its original damage/skill/ultimate/media path. Specialties shown in expanded roster. Economy and control profiles unchanged. Helper-level tests passed; full playthrough balance and browser QA remain pending.

### v0.13.1 — Roster polish and duplicate cleanup
Removed the visible hidden-combination shortcut and lineup header; legacy hidden-group data and saved-run compatibility retained. Focus stars toggle without opening or closing member lists. Duplicate cleanup uses an in-game modal with exact member counts and gold preview, pauses combat/automation while open, and only sells unlocked, unupgraded surplus members on confirmation. Cancel/Escape/empty cases do not change gold or units. Updated browser regression scenario.

### v0.13.2 — Settings cleanup, reroll drop zone and built-in music recovery
Quality is always automatic; concert is the fixed venue. Removed custom music URL and skip-seen settings, including stale overrides. Existing group reveal media remains. REROLL 100 G mirrors SELL at the top-right; dropping an unlocked member uses the original recast rules and preserves its slot, including confirmation for invested members. Invalid drops do not spend gold. Built-in synthesized music no longer depends on external URLs; consolidated audio unlock, context state recovery, and volume updates without scheduler restarts. Increased music bus gain from .32 to .48, ducked during group audio. Regression coverage updated; audible playback and actual browser QA require verification.

### v0.13.3 — Lobby group preview
All group tiles expose a consistent hover/focus preview using their registered first-reveal image (same fallback as the actual reveal), combat role, member count, live skill/ultimate definitions, activation/charge, and dealer/control specialty. Missing art is explicitly marked; no replacement group imagery is invented. Desktop mouse hover is non-interactive; keyboard focus and a separate touch info button are supported. Preview is viewport-clamped and does not alter selection or game mechanics. Browser regression added.

### v0.13.4 — Auto pick
Lobby's 자동 선택 button replaces the current selection with three distinct randomly selected groups; repeated presses redraw, and manual selection remains available. Disabled for daily mode. Eight-group run composition unchanged.

### v0.13.5 — Studio WebP compatibility
Image pickers explicitly include .webp, including batch media. WebP files with empty/generic or alternate browser MIME are checked for RIFF/WEBP signatures and uploaded with canonical image/webp; existing supported formats and limits remain. Crop accepts WebP inputs and retains the existing PNG output for circular portraits. Storage bucket already permits image/webp; no cloud permissions or catalog data changed.

### v0.13.6 — Audio recovery and proportional desktop viewport
Desktop uses a fixed 1840px logical game layout and uniform zoom based on available viewport width and height, with 36 logical pixels of bottom margin plus reserve for boss/ultimate rows. Side rails, board, HUD, header and controls resize together. Narrow/touch screens retain responsive layout. Audio now observes context state, resumes on trusted interaction/foreground return, re-arms failed music scheduling, normalizes invalid stored volume values, and includes a settings sound recovery/test button. Explicit mute remains respected until the user requests sound recovery. Original BGM, combat cues and group audio unchanged. Added desktop multi-resolution and audio recovery browser regression; actual audible output requires a real audio device.

### v0.13.7 — Sound restoration
Restored original sound cues and rendered the previous original synthesized lobby/battle/boss sequences into non-silent local WAV loops. HTML media plays BGM independently of Web Audio, with mode switching and reveal ducking. Original distinctive combat SFX remain via Web Audio, with short local media cue fallbacks if unavailable. Explicit launch/resume gesture starts both paths. One-time audio preferences recovery enables all sound with BGM 45%, SFX 60%; subsequent user changes are respected. Existing images, reveal audio, gameplay and viewport layout unchanged. Physical speaker output is not verified.

### v0.13.9 — Full roster balance pass
Reviewed all 30 groups. IVE unchanged. Buffed aespa (225 damage, 1.02s, larger splash), NMIXX (330 damage), STAYC (290 damage), Billlie (1s skill/2s ultimate stun). Nine distinct support profiles with strongest-aura rule, expanded range/strength for larger groups, individual cooldown relief, CUTIE STREET/FIFTY FIFTY control and ISEGYE other-group charge support. Independent ultimate burns by group, same-group replacement, legacy save conversion; reduced KISS OF LIFE and KiiiKiii burn multipliers to 2.3 and 2.25 as a precaution. Existing matched modern saved groups refresh combat numbers, preserving assets, membership, gold and progress. Old unmatched groups remain. No economy, audio, images, names or IVE own stats changes. Controlled combat and logic tests, not full-run balance proof.

### v0.14.0 — Lobby preview image containment
Fixed the lobby hover preview (separate from the full-screen debut): the image is now absolutely sized inside a fixed 16:9 frame, preventing intrinsic grid sizing from clipping portrait or square artwork. All source pixels fit via contain, with letterboxing where necessary. Existing source assets, group stats, audio and debut animation untouched. Tested the CSS in Chromium with five aspect ratios; full live catalog image verification remains pending.

### v0.14.1 — Restore original debut cinematic
Reverted only the v0.13.9 full-screen debut CSS override at the user's request. The original full-screen composition, title overlay and zoom animation are restored exactly. The v0.14.0 lobby hover preview containment fix remains unchanged. No images, audio, balance or gameplay changes.

### v0.14.2 — Wave and reveal freeze recovery
Schedule RAF before simulation; isolate HUD, roster, detail, effects, audio and drawing failures, recording bounded diagnostics in runtimeIssues. Wave state is committed before notifications and HUD refresh. Genuine simulation/automation faults pause with an explicit retry control instead of silently freezing. Group reveal arms cleanup before touching DOM, releases only its own pause, and has a deadline watchdog; successful combinations save immediately. Debut art/CSS/audio, combat numbers and economy unchanged. Fault-injection regression covers both reported scenarios; exact original browser exception was not captured.

### v0.14.3 — Silent automatic combat recovery
A simulation or automation error now retries the current run on the next visible animation frame, up to two times without a notification. Only a third failure before five seconds of healthy active simulation exposes the manual resume control. Manual retry stays available on persistent failures; the budget resets after five healthy seconds or a new run. No new game actions, gold changes, or replayed wave/combination actions are introduced by recovery. Real pause owners (debut/dialogs) are respected. Added transient/persistent error injection regression.

### v0.14.4 — P0–P2 stability and UX pass
Retry-safe enemy and round settlement, duplicate modal pause reconciliation, independent casting-state refresh, throttled combat redraw/HUD, squared-distance target scan, explicit studio combat revision (existing unmarked catalog retains patched defaults; subsequent publish opts in; IVE unchanged), saved-run snapshot preservation, enemy/upgrade/ultimate tooltips. Media not fabricated. Browser QA includes reward fault injection and diagnostics. Full-run QA uses six scripted strategies across six modes, independent CI steps, optional GRD_QA_SEEDS, and state invariants; not a guarantee of balance or actual device FPS.

### v0.14.5 — Fix initialization order discovered by browser QA
The duplicate-dialog listeners were registered in tour.js before game.js defined the DOM helper, aborting top-level initialization and leaving bossNames uninitialized. Registration now occurs in initTour after all scripts load. Boss presentation, combat and ultimate audio/FX are isolated from core simulation. Mobile purchase QA isolates concurrent combat income, retains assertions on both gold and unit count, and full-run QA asserts boot has no uncaught errors.

### v0.14.6 — P1 save integrity and desktop lobby regression
Versioned snapshots choose the newest local/IndexedDB value; legacy equal-version fallback prefers local. Failed IndexedDB open attempts are retryable. End-of-run deletion is an ordered, durable tombstone written to localStorage before IndexedDB. Writes within one tab are serialized and stale callbacks ignored. Finished/recorded saves are not playable. Lobby buttons share explicit dimensions and desktop QA measures them atomically after font/layout settling. Simultaneous failure of both stores or concurrent gameplay in multiple tabs is not guaranteed durable; explicit cloud restore remains available for a valid active snapshot.

### v0.14.7 — Guard initial resume and exercise browser storage
Disable resume until the initial IndexedDB/local snapshot comparison completes (unless a current in-memory save already exists). Add real Chromium storage/reload regression in addition to mocked failure tests.

### v0.14.8 — Season 04 foundations
Group-size progression (up to +12% at high investment for 9-member groups), capped distinct-support aura stacking, targeted minor buffs and shared catalog rules including IVE. New runs use separate S4 leaderboards; old runs remain playable but cannot submit to S4. Practice, collection milestones, cosmetic achievements, cumulative show summaries and daily preview use existing profile storage. No assets or economy prices changed. Large-scale QA is separate from ordinary smoke tests. The 5,000-run workflow must complete before any final balance claim.

### v0.14.9 — Unified rankings
Remove season selection and new season identifiers. Use the existing unseasoned grd_scores table (both public score tables were empty at migration inspection), fold local/profile bests by difficulty and daily date, and retain legacy save format compatibility via economyVersion. Practice remains excluded. No combat or economy adjustments in this patch.

### v0.15.0 — Early/mid-game balance
Start 1800G/6 diamonds; focus casting and recasting favor missing unlocked recipe materials (45/35/25/15% branch by wave); normal/gamble/choice/recast prices unchanged. First four group upgrades, stage expansions and training levels reduced; combination cost through R10 reduced 20%. R1–24 monotonic raw HP curve reconnects to original R25+; extra early kill and clear income plus one diamond at R3/R8 clears. Existing saves do not receive starting resources again. Full-run telemetry tracks first formation, rank and MYTHIC; rerun 5000 seeds. No claim of final balance until validation.

### v0.15.1 — Late-game tuning and final-pass QA
Smooth R21–50+ HP growth, later boss HP and time limits, increased late clear income, cheaper MYTHIC (R20+ except EASY) and mastery (R24+), more manageable early focus odds and EASY HP. Modest QWER, IVE, aespa tuning; explicitly published studio overrides are retained. Completed batches are compacted safely; the latest batch stays available for HUD. Role-specific attacks, ultimate rings, rank impact and reduced-motion CSS; no first-debut changes. New 30-group/three-tier/six-enemy regression, 200-wave forced-settlement stress and responsive dialog checks. 10,000-run matrix includes revised reserve-oriented policies; results are not strictly apples-to-apples for changed policies and are not human clear rates. Real-device FPS/long-duration memory and missing media remain outside CI.

### v0.15.2 — Slower star progression
New games start with 1800G/3 diamonds. Focus-draw branch 25/22/20/15%; conditional gamble 3-star chance 0.5% (0.1% per base attempt), 2-star unchanged. All manual/drag/batch/automatic merges charge 300G (1→2) or 1000G (2→3), with insufficient-fund checks, displayed costs and auto-casting reservation. No hard round restriction; rare augment grants remain available. Existing saved balances and tiers are preserved, new merges use new rules. MYTHIC unchanged. Target first 3-star 12–17R is a hypothesis, not a verified result.

### v0.15.3 — OH MY GIRL roster replacement
Replaced FIFTY FIFTY in the canonical 30-group web roster with six-member 오마이걸 (효정, 미미, 유아, 승희, 유빈, 아린). Support/control: damage 251, interval 0.85s, range 205; Dolphin every five attacks reduces nearby cooldowns by 0.24s, 22% attack-interval aura in radius 205; 비밀정원 slows all enemies 60% for six seconds, charge 45s, existing boss resistance applies. New roster, selection, daily release and Studio use the new ID; old assets are not transferred. Existing saved runs retain their original group and legacy support tuning. New artwork/audio can be registered separately. Added roster replacement regression to full-run QA.

## v0.15.4 — Playtest QoL
- Bulk normal casting uses the lesser of open board slots and affordable draws at click time (no five-draw cap); one consolidated HUD refresh and cue.
- Repeat group reveals use logo-only cinematic art and registered group audio for up to 6.5 seconds; combat pauses, SKIP/Escape resumes, missing logos fall back to group name.
- A group missing exactly one unlocked material can be completed directly for 3 diamonds plus the existing group combination gold cost, even on a full board. No temporary deployment slot or additional random draw.
- Ultimate auto-toggle sits beside ultimate chips; board sort uses Korean group names and member names, placing groups first within their group and preserving unit data/locks.
- Field danger at 50/60 enemies: non-interactive red pulse and short siren, rate-limited to once per six seconds; respects audio and reduced-motion settings. No wave or combat stat changes.

## v0.15.5 — Battle information and challenge bosses
- Always-visible compact role/specialty labels in left roster from live combat profiles. Sort all completed groups first, then Korean group name and member name; no stat changes.
- Repeat reveals restore the 300ms battlefield logo overlay without pausing combat. Registered BGM plays for up to 6.5s independently; another reveal replaces current audio. First reveal unchanged.
- End results show MVP debut art (same asset priority as pool preview) and challenge rewards.
- Optional challenge boss offer on R6, 11, 16, 21, 26 and every fifth round thereafter; one attempt per offer, no entry cost. Diamonds 3/4/5/6/7..., HP = wave HP × 3.2/3.6/4.0/4.4/4.8 (cap 5), 40/38/36/34/32 seconds (floor 25). Challenge counts toward field cap, has boss control resistance but no regular boss patterns, augment or gold rewards; timeout removes challenge only. Independent of normal wave completion, persisted in run snapshots. Not offered in practice. Initial balance requires live playtesting.

## v0.15.6 — Wide battlefield
- Round counter centered at the top; gold/diamonds remain left and kills remain right.
- Removed all three batch action buttons and visible automatic-operations controls, including mobile automatic casting. Team training moved to a full-width left roster button named 전체 강화 (same eight levels, gold costs and +12 percentage points attack multiplier per level). Ultimate auto-fire remains beside ultimate controls.
- Desktop layout uses two columns, reclaiming the entire right rail for the field. Canvas retains its original 900:420 coordinate system and aspect ratio; desktop zoom and hit testing remain proportional. Mobile uses a single column.
- Older saves resume with hidden automation disabled; unit lock flags and ultimate automation preference are preserved.

## v0.15.7 — P0/P1 balance pass
- Team training costs: 1000/1800/2800/4000/5500/7500/9500/12000 G (44,100 total; unchanged +12 percentage points of attack multiplier per level). Stage expansion costs: 250/450/850/1500/3000 G (6,050 total). Casting, reroll, evolution, MYTHIC and mastery prices unchanged.
- NORMAL/DAILY raw HP R26–30: 22000/25000/28500/32500/38000; other modes' regular-wave HP remains unchanged. R29 count remains 54. Challenge HP coefficients multiply existing wave-scaled HP by 1.08/1.10/1.12/1.15 (tier 4 onward); R6/11/16/21/26 time 40/38/36/36/34s. Diamonds remain 3/4/5/6/7, with no change to failure semantics. In NORMAL actual challenge HP is 2246/7417/22028/63053/164916.
- aespa splash 41/87% → 39/84%; LE SSERAFIM ramp cap 15% → 13.5%; A2O LITE chain retention 72% → 78%; TWICE basic slow 25% → 28%, skill 45%/3.2s → 48%/3.4s, local ultimate 50%/3.5s → 52%/4s; BESTie aura radius 170 → 185 and cheer radius 180 → 195. tripleS AAA observed without change; IVE unchanged. No art/audio changes. P2 cross-mode and mastery tuning deferred.
- Deterministic source-engine audit: same 4 seeds × 3 strategies × 3 revisions, 36 completed scripted simulations. Baseline 5/12 clear, mean reached R27.50, challenge 48/53; initial candidate 5/12 clear, R26.75, challenge 44/50; final candidate 6/12 clear, R27.33, challenge 45/51. Final focus/diverse/gamble clears 1/4, 4/4, 1/4 respectively; first-candidate regressions motivated smaller nerfs and challenge increases. Some early 3-star outcomes and R22–29 losses remain. These small samples are not human clear rates or statistical validation. All 30 groups rechecked with fixed-target combat scenarios; no browser UI/audio or live studio override verification.
- Added tests/balance-audit.mjs: `node tests/balance-audit.mjs --runs=1000` (optional `--offset` for sharding or `--ref` for baseline). Tests real engine, not visual rendering; invariants exclude optional challenge bosses from regular batch counts. Updated browser full-run QA to attempt challenges on NORMAL and exercise instant combination. Added 20-shard GitHub Actions workflow for exactly 1000 normal runs with unique condition check and aggregated artifact. Full 1000-run result not yet verified at merge; do not claim complete until workflow summary is available.

## v0.15.8 — P0/P1 strategy balance
- New runs: 3-star evolutions and gambling 3-star outcomes unlock at R10; an unused miracle augment stays reserved until then. Existing earned stars are preserved. Evolution costs and basic casting costs unchanged. Gambling 400G, 20% base success, +2.5 percentage points per consecutive failure and guaranteed success after five consecutive failures; successful draw resets streak. Streak saved, older saves default to zero. UI shows current success/conditional tier probabilities and rank lock.
- Focused teams: duplicate damage factors 100/78/50/29/18/10% (formerly 100/65/38/23/16/10%); distinct support aura stacking unchanged. 7/8/9-member target missing-member priority +2.5/5/7.5 percentage points; max invested large-group growth +15% (formerly +12%). No base group damage, role, image or audio changes. IVE base profile unchanged.
- NORMAL/DAILY raw HP R20–30 = 7600/9100/10800/13000/15500/18500/21000/24000/27500/31500/36500. Regular R20/R25 boss HP factor 4.9 (was 5.2), R30 4.8 (was 5); R20+ regular boss limit 95s (was 85). Normal bosses with <=25s remaining get attack priority within range, not challenge bosses. Other modes' regular HP/limits unchanged.
- Challenge multipliers relative to original challenge wave-scaled HP 1.22/1.24/1.25/1.30+; actual NORMAL R6/11/16/21/26 HP 2538/8361/24585/67565/177952; times and diamond awards unchanged from v0.15.7.
- Training costs 1000/1600/2400/3400/4800/6500/8500/11000 G (39,200 total); mastery 1600/2600/4000/5500/7500/10000/14000/18000 G (63,200 total), eligibility and multipliers unchanged. Stage expansion and ascension unchanged.
- Paired full-run sample, five seeds × three policies: v0.15.7 7/15 clear, mean reached R27.0; v0.15.8 11/15 clear, mean R28.73, focus 4/5, diverse 5/5, gamble 2/5 (previous 1/5,5/5,1/5). No pre-R10 3-star in candidate, no state invariant errors. Challenge 61/71 wins vs 56/63. Fixed-target combat scenarios across 30 groups; 20 focused recruitment trials/group/revision, 1200 recruitment-only trials, R12 with 18 slots and no diamonds: 7–9-member group average formation costs fell roughly 7–19%, 4–6-member costs unchanged. Nine targeted regression checks passed. These are scripted samples, not human clear rates. Full 1000-playthrough result remains unverified; browser, live catalog overrides and P2 device/resource tests not included.
- Run `node tests/balance-audit.mjs --runs=1000` for full scripted QA, `--recruit` for recruitment-only group audit, optional `--ref=<commit>` for comparison. Updated 1000-run workflow and early-star regression assertions.

## v0.16.0 — Stage expansion
- Rank traits: 2-star skill damage and cheer effect +5%; 3-star role-specific bonuses (area/chain reach +10%, control duration +10% subject to existing control caps, support aura/cheer range +10%, crit chance +3pp, rapid interval -4%, sniper boss hit +6%); MYTHIC ultimate power/duration +8% where applicable, existing caps retained. Existing individual group skills remain. Details and pool preview describe unlocked traits.
- Special stage missions at R4/12/20, seeded selection, three-round deadline after offer; rewards 450/650/850 G; completion once, no failure penalty. Missions check cumulative distinct formations/current rank/additional kills (onepick also training). Contracts offered R8/18, optional: next three rounds regular wave HP +15% (including regular bosses) for 1200G, or all casting/recasting/instant combination blocked for 2 diamonds. Manual normal combination, evolution, upgrades remain available. Rewards issued only when all three contracted batches clear. FEVER at 30 combo, +4% attack for 6 game seconds, 60 game-second cooldown, no extra currency. Stage events disabled in practice/daily; rank traits apply normally.
- Range circles follow selected/dragged unit, green support radius and affected allies; compact next-three-wave forecast; result analysis uses actual failure reason, remaining enemies, dominant type, boss HP, deployed roles and event statistics, with heuristic advice (not causal diagnosis).
- ONE PICK (30R, 0.84 HP multiplier): selected or random single allowed complete group, seven other teams as member pool, all formation and gambling paths restricted, hidden group creation disabled. SPECIAL (30R): seeded one of +12% regular enemy speed, +12% regular-wave HP, no gamble. Both retain local mode records, excluded from public rankings pending leaderboard support. Existing public ranking records not reset; balance changes can affect comparability. Config and event state included in normal save snapshot; old saves lazily initialize events.
- Producer profile venue customization: concert/broadcast/awards baked art (all three assets verified present), five light colors, three background tones; saved in profile, no combat effect. Existing skin and media retained. No new currency.
- Validation: nine previous engine regression checks and fourteen new feature checks passed; ten full scripted runs (8 clear: normal 3/4, onepick 2/3, special 3/3). Onepick support example fromis_9 failed R27, TWICE cleared R30; no claim of balanced full roster. Three special rule paths and both contracts exercised. No browser/device/screenshot verification or cloud round-trip executed. Run `node tests/balance-audit.mjs --runs=6 --mode=onepick --onepick=twice`, `--mode=special --rule=rush`, or `--contract=tough`; 1000-run workflow remains normal by default.

## v0.16.1 — Korean rank labels
- Player-facing MYTHIC labels are now 초월; practice mastery label is 초월 강화. Internal `mythic` / `mastery` fields, achievement IDs, CSS classes, eligibility, prices and combat effects are unchanged.

## v0.16.2 — Stable combat viewport
- Desktop CSS zoom now depends only on actual viewport size (1920×1140 reference), never on changing combat DOM height; removed combat ResizeObserver feedback. Reserve fixed HUD row, forecast and ultimate strip heights so board position stays stable when events appear/disappear; mobile retains responsive layout. Prevent desktop scroll anchoring and scrollbar width shifts. No economy or combat changes.
- Mock DOM regression: 1000 redundant resize callbacks at fixed dimensions produced one zoom write; true viewport resize and desktop/mobile transitions passed, no dynamic height reads or ResizeObserver. HTML IDs unique and all versioned assets use 0162. Actual browser motion not yet reproduced or verified.

## v0.16.3 — Member image optimization
- Studio 3.2: private original bucket `grd-member-originals` (admin-only SELECT/INSERT, 8 MiB per file), crop parameters retained in catalog memberSources; public memberPhotos holds 128×128 WebP quality .84 in grd-media/member-thumbs with immutable versioned URLs. File/URL crop and batch uploads supported; group photos/reveals/logos/audio unchanged. Batch uses center crop. Previously cropped legacy image is the best remaining source, not a recovered uncropped original.
- Existing public catalog r41 has 59 legacy member URLs. Next Studio public save converts all legacy images using their existing crop/center, retains successfully converted draft entries if retrying, and only publishes after conversion. Previous public objects are retained, not deleted. Until republished, game uses legacy URLs as fallback; old saves prefer available optimized thumbnails. Private original bytes cannot be read by normal players; path/coordinate metadata is present in published JSON but discarded from game runtime. Preload only active pool's optimized member URLs; no additional medium portrait asset needed in current UI.
- Verified private bucket and administrator-only policy configuration; seven changed JS files syntax checked, 11 isolated catalog/crop/HTML checks passed. Actual authenticated Studio upload, production catalog conversion and end-to-end browser verification remain untested.

## v0.16.4 — Admin-only lobby Studio entry
- Removed the battle footer Creator Studio link. The lobby action is hidden by default and appears only after the existing server-side admin RPC passes; permission checks fail closed, stale responses cannot restore access after logout, auth/focus/lobby changes recheck access, and clicking rechecks before same-tab navigation. Studio's independent authorization and existing database/storage policies are unchanged. The grd.asia CNAME is preserved.
- 14 isolated authorization/UI assertions passed, including guest/non-admin denial, successful admin navigation, failed RPC, stale logout race, sign-in/focus changes, hidden markup, removed battle footer, and CNAME. Live authenticated browser verification not performed.
