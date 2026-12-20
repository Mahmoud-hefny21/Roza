# Our Little Story · Design review

The project has a cover and eight story sections on one Next.js route. A single background audio element spans the transition. The review compared the original production build with the updated one at desktop, tablet and phone widths.

| Area | Finding | Change |
| --- | --- | --- |
| Cover | Portrait cropping removed the lit tree and most of the village. | A separate portrait illustration keeps both landmarks and the couple. The cover responds to pointer motion, and the title reveals word by word. |
| Beginning | The hero photo lost its ornament on phones. The opening offered little context about the couple. | The photograph now favors the ornament on narrow screens. The date beneath the names links the opening to the clock. |
| Letter | The envelope looked flat, and the reader moved while the letter grew. | An illustrated stationery backdrop, layered flap, inset seal and a reserved text area keep the focus on the letter. |
| Tree | The artwork had visible edges and there was no indication of which photos had been opened. | A feathered edge, discovery count, highlighted frames and a note beneath the star encourage exploration. |
| Memories | Five large, stacked prints required considerable scrolling on phones. | An album with scroll snapping, buttons, position indicator and swipe navigation lets readers move at their own pace. Desktop keeps the scattered prints. |
| Timeline | Clicking a photo repeated the gallery experience. | Each event can include a second recollection. It opens in place, and readers can still enlarge the picture. |
| Together | The clock offered a single view. | A framed keepsake switches between elapsed time and total seconds. Both derive from the configured start date. |
| Gifts | Uniform geometric boxes lacked the material detail of the cover. | Three ribbon and paper treatments, moving lids, opened indicators and a bonus message reward a complete visit. |
| Finale | The automatic ending gave the reader little agency. | The reader can reveal a wish, light up the sky, view the full photo, fold the note or return to the beginning. |
| Sound | Reopening the player reset the displayed volume. | The floating player was removed by request. Music starts on opening and loops across the whole story. Optional effects are configured in the content file. |
| Navigation | Visitors could not tell where they were in a long story. | A thin reading progress line and in-page links replace the floating menu. |
| Performance | Phones loaded the full landscape cover. Snow also animated behind the reader. | Responsive artwork, deferred chapter code and pausing the canvas in a modal reduce loading and rendering work. |

## Verification notes

Run `npm run build` and then `npm test`. The tests use the bundled sample content. They cover six viewport sizes, reduced motion, canvas changes, playback, continuous music, keyboard interaction, dialogs, hidden messages, image decoding, timeline details, both counter modes, the finale and password sessions. They also collect HTTP failures, console errors and automated accessibility findings.

Visual checks used Edge with simulated screen sizes. Real iOS Safari and Android hardware can differ in audio behavior, font rendering and GPU performance. Check the deployed URL on the intended device after changing media. Personal text and images can change wrapping, cropping and download size.


