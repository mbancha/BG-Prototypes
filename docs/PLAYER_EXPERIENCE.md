# Digital prototype player experience standard

Apply these principles to each game's rules, components and decisions. Each new game owns its repository, assets, print tooling and deployment. Iterate through ideation, refinement, digital prototype, print-and-play and repeated playtesting.

## Start on Setup

Show Setup on the first visit, after reload and on returning to begin a
session. Provide a Start game button with a ready-to-play lineup of one
human and the game's stated number of bots. Fill other seats automatically
for each supported count and enforce roles, teams and faction restrictions.
Show what each game setting changes, its effective default, units, limits
and dependencies. Make the seed available for reproduction. Keep diagnostics
secondary. Offer Resume for compatible saves. Setup and edits leave the
saved session intact.

## Play through the components

Lay out the main screen around the information a player needs together for
the game's representative decisions. Sketch desktop and tablet layouts before
implementation. Show the current decision, important state and legal targets
where they matter. Settings, references, logs and exports use compact
secondary controls. For games with cards, use the authored faces consistently
in play, previews, reveals and inspection. Provide matching accessible text.
Show mutable state such as damage, ownership and selection from game data.

Use stable component identities across views. Generate a coherent set of raster assets for meaningful distinctions such as terrain, suit or role. Use those assets in the first interactive build and review them at the smallest play size. For games with print and digital views, use one stable-ID asset registry. Compose approved artwork, current data, typography and icons into complete card faces during the build. Regenerate the relevant faces when wording, costs, icons or layouts change. Review the full catalog, including long effects and maximum values. Players read the actual component when making a decision.

Preserve meaningful geometry: order, adjacency, orientation and occupied spaces. Ownership uses color plus insignia or shape. Public supplies show recognizable pieces with accurate counts. Private faces are rendered only for their authorized viewer. Bots receive the same permitted information.

Show consequential events, including bot actions, at their source and
destination. Use a readable card reveal when the rules expose a new face.
Queue public events in order, offer pause and speed controls, and communicate
the result under reduced motion. Keep timers synchronized with Undo, Resume,
restart and game end. The player can follow public changes with the log closed.

## Card layout and icon vocabulary

Give related cards a cohesive frame and distinct information zones. Align repeated fields to stable boundaries: title, portrait, costs, stat band and effect text. Size each zone for its actual content; compact stat bands create room for readable abilities. Keep objectives' condition and reward visually distinct. Apply the game's approved layout consistently across component families.

Use icons in costs, stats and effect text, including equipment. A pictorial legend pairs every used glyph with its meaning. Familiar nouns use consistent glyphs; verbs, timing, targets, quantities and exceptions remain explicit. Unit abilities use a consistent perspective, usually first person. Aim for creative, original, succinct effects.

Design glyphs as distinct silhouettes at their smallest practical size. Shared frames identify related concepts; glyphs identify members. Reinforce color with shape. Use pale matching fills beneath stronger colored symbols for contrast. Separate easily confused hues, then check grayscale and table-distance recognition. Quantities have clear numeral placement or readily countable repeated symbols.

Keep visual style cohesive and tactile. Quiet light backgrounds, subtle paper grain and restrained accents support print readability. Select expressive art directions that fit the game. Preserve approved character identities and recognizable gear across portraits, cards and standees.

## Print as a physical product

Specify dimensions in inches or millimeters and verify exported PDF geometry at Actual size. Component size governs sheet layout. Arrange long tracks across multiple rows when necessary, keeping sections large enough for their pieces. Derive holder size from the card plus an explicit margin on every side; place ownership and identity symbols in the visible margin.

Use page space deliberately. Group related cards on shared sheets, place tracks in suitable spare areas, and order sheets by how players use the components. Include the components currently used by the game. Map margins preserve the artwork's ratio and join alignment while using the intended printable area.

The table reference is concise: bold terms, short bullets and a complete pictorial legend. Put shared rules there and component-specific effects on cards. Place detailed design and implementation material in their owning documents. Check every rendered page, representative actual-size cards, long rules, icon numerals, cut lines, folded pieces and grayscale.

## Language and source ownership

Write current-state documentation: describe the rules, components and behavior that exist. Integrate decisions into their owning sections as they become current. Keep one design document, one digital implementation document and one data sheet in the game's existing folder. Store clearly labeled assets under the game repository's assets directory. Local exports identify their authoritative source and verification date.

Use direct, plain language and short connected explanations. Headings and bullets aid scanning; bold terms establish hierarchy. Record decisions once, use stable names throughout, and preserve essential rule conditions when shortening text. Keep implementation diagnostics in engineering records and player-facing copy focused on play.

Keep the active workspace compact. Check references and consumers before removing superseded files. Version control preserves revision history. Maintain current source, approved masters, useful build inputs and deliverables.

## Turn flow and accessibility

Begin turns and resolve deterministic bookkeeping automatically. Keep strategic choices, optional spends, targets, voluntary passes and end-turn choices explicit. If an explicit multiplayer mode shares a device, give it a deliberate privacy handoff. Bots act automatically during setup, turns and reactions. Schedule the seat that owes the decision, including during interrupts.

Support direct piece/card selection, legal-target highlighting, previewed costs and consequences, and cancel/reselect before commitment. Provide mouse, touch and keyboard paths. Undo returns to a meaningful decision with its automatic consequences handled consistently.

Keep decisions visible at full or crowded component counts. Use wrapping, scrolling and zooming where appropriate. Make all other authorized information inspectable at its relevant component or indicator. Inspectors support focus and single tap as well as hover, remain within the viewport and update with live state.

## Acceptance and evidence

Verify Setup first, a valid default solo lineup, a changed setting with a visible effect, and an invalid combination rejected by the rules. Play a human decision, watch the bots act, and check that control returns at the next meaningful choice. Verify your game's applicable optional choices and ending. Cover hover, keyboard and tap inspection, Undo across a bot move and Setup → Resume. Check privacy, state and RNG serialization, and invalid-action rejection.

Inspect Setup, ordinary play and a crowded decision at normal zoom on desktop and tablet. Watch a rapid bot sequence with the log closed. Record the test, build and asset results, exact simulation and replay seeds, completions, stalls, loops, visual findings and bot weaknesses.

Compare objective difficulty and reward size in playtests. Use the game's own mechanics and component needs to choose quantities, dimensions and timing.
