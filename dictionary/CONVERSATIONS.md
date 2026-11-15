# Conversation library

The **Conversations** tab lives inside the dictionary app and shares its navigation, typography, and dark/light themes. Open `index.html#conversations` directly or choose Conversations in the navigation. Like the rest of the dictionary, the player uses relative paths and script files so it can be opened locally without a build step.

The entry point is a category landing page. **People and connection** is the one available collection, with five conversations in this order:

| Conversation | Learning goal |
| --- | --- |
| Your name | Greet someone and exchange names. |
| My sister | Ask about a family relationship and ask to speak with someone. |
| The teacher | Greet a teacher respectfully and ask permission. |
| This one is for you | Offer a gift and make clear who it is for. |
| A song before good night | Greet a friend in the evening, invite them to sing, and say good night. |

The remaining six categories are shown as **Not added yet**, with no playable scenes. Category and scene IDs, volume folders, and source numbers remain internal; the reader and collection show titles and learning goals without volume or conversation-number tags.

Four scenes use their original MP3s. “A song before good night” uses `scene_30_take_02.wav`, which replaces only Nara's fourth turn with a single-speaker Ayinde retake. The original MP3 is preserved; all other turns and the original scene timing are retained. The Celan, English, situations, and speaker names come from `audio/conversations/volume_01/CELAN_AND_ENGLISH.md`, including written **I** rather than the recording copy's pronunciation spelling **ee**.

## Playback

- Play/pause and seek through the recording.
- Highlight the current speaker's complete turn with its English translation below it.
- Select any turn to play from there.
- Replay one turn and stop, or enable Loop line to keep practising it.
- Choose normal speed, 0.8×, or 0.65×.
- Hide or show English without interrupting playback.
- Keep playback controls in reach while scrolling on a narrow screen.
- Leaving Conversations pauses the recording. Dictionary clips and conversation audio do not overlap.
- Choose a scene in the collection sidebar, use Previous/Next, or use the scene picker on a narrow screen.
- Scene changes stop the previous recording, clear line loops, retain the selected speed and English visibility, and wait for Play before requesting the next MP3.
- All categories returns to the landing page and stops playback. Choosing Conversations in the app navigation also opens the landing page.

Only these five conversations are integrated. The other 85 scenes remain outside this app library.

## Timing and maintenance

`app_data/conversations.js` contains the seven category descriptions and five scenes' relative audio paths, bilingual turns, learning goals, situations, and start/end seconds for their particular takes. `window.CELAN_AUDIO_BASE` overrides the default `../audio`, just as it does for dictionary recordings. Audio is requested only when playback or seeking is initiated.

The local timing check at `outputs/conversation_player/timing_check.html` decodes all five MP3s, detects pauses from 10 ms RMS frames (threshold 0.006, minimum pause 160 ms), and estimates pitch within speech spans to help identify alternating voices. The observed durations, pauses, and pitch estimates are saved in `outputs/conversation_player/people_connection_timing.json`. Turn boundaries sit within pauses before the following voice, and internal pauses stay in their speaker's turn.

| Conversation | Duration in seconds | Turn starts in seconds |
| --- | ---: | --- |
| Your name | 10.187755 | 0, 2.67, 5.25, 8.77 |
| My sister | 8.437551 | 0, 2.39, 4.85, 6.56 |
| The teacher | 9.482449 | 0, 1.55, 2.93, 5.77, 7.49 |
| This one is for you | 7.627755 | 0, 2.71, 4.95, 5.98 |
| A song before good night | 12.434286 | 0, 1.69, 4.75, 7.32, 9.68, 11.37 |

Timing is approximate and based on the waveform, not a listening verification or word alignment. Listen to confirm each mapping before treating it as final teaching material; the original recordings are also marked as first takes in their guide.

The player highlights turns, not individual words. Precise word highlighting needs reviewed word timestamps. Do not distribute words evenly across a turn or infer one-to-one Celan/English word matches.

If the MP3 is replaced with a new take, recheck the timings. Future scenes should use their own reviewed timing data and written Celan scripts.

## Verification

Run `node dictionary/conversations.test.cjs`, `node dictionary/app_data.test.cjs`, and `node dictionary/app_runtime.test.cjs` from the project root. The checks cover category entry, exactly five playable scene/audio pairs, scene switching, the narrow-screen picker, return navigation, unloaded seeks, audio-driven highlighting, one-turn replay, final-line looping, intentional pause followed by a queued end event, translation visibility, speed, and source error recovery. The data check compares every bilingual turn with its existing guide and checks continuous, positive timings.

Browser checks use a localhost preview, including actual MP3 playback, tab switching, replay and loop controls, deep-link reload, both themes, and desktop/narrow layouts. Screenshots are in `outputs/conversation_player/`. Direct `file:` navigation was not verified in the preview browser, whose URL policy permits only HTTP and HTTPS.
