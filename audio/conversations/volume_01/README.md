# Conversation Volume 1 — scene recordings

Read the [Celan and English guide](CELAN_AND_ENGLISH.md) for every scene alongside its recording.

Thirty complete dialogue recordings, one first take per scene, follow the [approved written Celan and English script](../../../learning_center/everyday_conversations_volume_01.md). The [ElevenLabs performance copy](../../../learning_center/everyday_conversations_volume_01_recording_copy.md) supplies mood tags and pronunciation spellings. Use the written script for subtitles and teaching.

| Role | Voice |
| --- | --- |
| Nara | Ayinde — young British Nigerian |
| Toren | Lily — Velvety Actress |
| Liorin | Ehshara |

Recorded in ElevenLabs Dialogue mode with Eleven v4. The performance input uses **ee** for written **I**, plus the sound cues in the performance copy. The files are MP3, 44.1 kHz, 128 kbps, mono.

| Scene | Recording |
| --- | --- |
| 1. Your name | [Listen](scene_01_take_01.mp3) |
| 2. My sister | [Listen](scene_02_take_01.mp3) |
| 3. The teacher | [Listen](scene_03_take_01.mp3) |
| 4. The blue tunic | [Listen](scene_04_take_01.mp3) |
| 5. A coat for the cold | [Listen](scene_05_take_01.mp3) |
| 6. The blue glove | [Listen](scene_06_take_01.mp3) |
| 7. The wet shirt | [Listen](scene_07_take_01.mp3) |
| 8. A first word | [Listen](scene_08_take_01.mp3) |
| 9. Write it down | [Listen](scene_09_take_01.mp3) |
| 10. The written name | [Listen](scene_10_take_01.mp3) |
| 11. The song | [Listen](scene_11_take_01.mp3) |
| 12. Learn the song | [Listen](scene_12_take_01.mp3) |
| 13. Dance or play? | [Listen](scene_13_take_01.mp3) |
| 14. Who will win? | [Listen](scene_14_take_01.mp3) |
| 15. Flowers in the garden | [Listen](scene_15_take_01.mp3) |
| 16. This one is for you | [Listen](scene_16_take_01.mp3) |
| 17. Three seeds | [Listen](scene_17_take_01.mp3) |
| 18. Under the tree | [Listen](scene_18_take_01.mp3) |
| 19. The bird at the window | [Listen](scene_19_take_01.mp3) |
| 20. The wind and the window | [Listen](scene_20_take_01.mp3) |
| 21. Moonlight | [Listen](scene_21_take_01.mp3) |
| 22. Wood for the hearth | [Listen](scene_22_take_01.mp3) |
| 23. Two jobs in the kitchen | [Listen](scene_23_take_01.mp3) |
| 24. The hot tea | [Listen](scene_24_take_01.mp3) |
| 25. Taste it again | [Listen](scene_25_take_01.mp3) |
| 26. A song for the teacher | [Listen](scene_26_take_01.mp3) |
| 27. My sister sings | [Listen](scene_27_take_01.mp3) |
| 28. That joke | [Listen](scene_28_take_01.mp3) |
| 29. The forgotten word | [Listen](scene_29_take_01.mp3) |
| 30. A song before good night | [Listen](scene_30_take_02.wav) |

All 30 files passed a technical MP3 opening check; total runtime is about 5 minutes. These are first takes. Listen for pronunciation and performance before using them as final learner audio.

## Scene 30 line replacement

The app now uses `scene_30_take_02.wav`. Nara's fourth turn, “Lia. Aenthaelaen Inko.”, was re-recorded with Ayinde alone in Eleven v4 after a doubled voice was reported. The generation uses `[warm] Lia Aenthaelaen eenko`; it avoids the former `[joining]` cue. The downloaded single-line master is `scene_30_nara_line_04_take_02.mp3`.

Only the 7.32–9.68 second slot was replaced. The replacement was level matched, faded over 5 ms at its edges, and padded with silence to fit that slot. The complete scene remains 12.434285714285714 seconds, so all turn boundaries remain valid. Outside that slot, the WAV samples equal the decoded original. The original MP3 is preserved. Technical checks passed; the new take still needs the user's listening review. Provenance and hashes are in `outputs/conversation_player/scene_30_retake_receipt.json` at the project root.
