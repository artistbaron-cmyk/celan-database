# Dictionary audio playback

The local dictionary app plays the active MP3s in the sibling `audio/` folder. The user approved the earlier active clips for app playback on 2026-10-16. The app uses the current recordings, including approved retakes that replaced flagged originals and the Distance and Quantity Limits and Relative Days first takes.

## What is linked

The dictionary has 1,503 headwords. The [Serdel recordings](../audio/expressions/volume_013/README.md) pair three phrases by Ehshara with three sentences by Ayinde. [Vethkinn, Thalkinn, Shalkinn and their six examples](../audio/RELATIVE_DAYS_AUDIO.md) have first takes linked. Kadzhiren uses the creator's Braon recording for the standalone word and Ayinde recordings for both example sentences. All three replacements are linked, and no Kinship 1 audio remains pending. Rejected clips remain excluded from playback. The [import receipt](../audio/retakes/kinship_1_2026_12_16/approved_imports.json) records the source filenames, confirmed sentence mapping and file hashes.

| Content | Playable recordings | App link key |
| --- | ---: | --- |
| Headwords | 1,503 | `dictionary_entries.csv.id` |
| Listed variant forms | 210 | Parent headword ID plus `#vNN` in metadata order |
| Examples and expressions | 2,400 | Example `entry_id` or expression `expression_id` |

The 2,400 phrase recordings include 2,303 dictionary example recordings and 97 Expressions recordings. All 2,314 dictionary example texts have an exact-text recording; some examples share a recording through the catalog's ID aliases. A sentence may appear under several words, and each placement points to the same take. The separate Expressions view uses its own recordings or a matching headword recording.

The original recording selector read a narrower source file and only took rows displayed as `sentence`. That left 208 visible app example texts without audio. The 2026-10-16 completion pass used the user's approval of all visible app examples and recorded those 208 texts with Ayinde v4. Run `python3 audio/expressions/audit_app_gaps.py` to refresh the [gap audit](../audio/expressions/app_missing_audio.csv) after app content changes.

The 2026-10-29 Distance and Quantity Limits batch added four headword clips with Ehshara and 11 distinct example clips with Ayinde v4. These are first takes linked to **nevu**, **arin**, **mbetu**, **senu**, and their examples.

The controls appear beside a headword, a listed variant, an example, or an expression when a linked recording exists. The browser loads an MP3 when its play button is pressed. Only one recording plays at a time.

## Maintain the link map

The generated [audio catalog](app_data/audio_catalog.js) maps stable IDs to URL-encoded paths under `audio/`. Do not edit it by hand. After changing an active MP3 or its manifest, run this from the project root:

```sh
python3 dictionary/build_audio_catalog.py
node dictionary/app_data.test.cjs
node dictionary/app_runtime.test.cjs
```

The builder reads active volume manifests, excludes `ERROR_` names, checks each file's SHA-256 against its manifest row, and checks headword and variant IDs against the app data. Under the user's playback policy, every unflagged active clip is available in the app. A file that has been edited needs its active manifest hash updated before rebuilding.

## Local use and eventual publishing

For local use, open [index.html](index.html) with the `dictionary/` and `audio/` folders in their existing positions. The app's default audio base is `../audio`.

If the app is later published, serve the audio files as static assets alongside the dictionary, keeping the same paths, or set `window.CELAN_AUDIO_BASE` to the public base URL for the `audio/` folder before `script.js` loads. Publish the generated catalog with the app. The current active audio totals about 184 MiB; individual MP3s load only when played. A separate paid audio service is unnecessary for local use. Hosting or publishing has not been done here.
