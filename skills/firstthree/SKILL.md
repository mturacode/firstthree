---
name: firstthree
description: Turns an idea for a short video into a small 3D film with actors, places, camera moves and exact times, or cuts an existing video into its shots and pins the exact moment viewers left. Use for reels, Shorts, TikTok, ads, launch or product videos, when someone asks for a storyboard, a hook, a better opening, or why people stop watching.
---

# firstthree

Run it as `npx github:mturacode/firstthree`, below `firstthree`. Speak the user's language; `--lang` can be `en`, `zh` or `tr`.

## They have an idea

1. Ask at most two things, together: who should stop scrolling, and what do those people have at the end that they lack now? If you were told, don't ask.
2. Offer **three openings that differ in kind**, one line each, and let them choose. Good kinds: the result first; the mistake being made; a claim that needs proof; a question the viewer has at this moment; something visibly odd that the video then explains. Say which one you would take and why. Only claims the user can back up: no invented numbers, customers or results.
3. Write `plan.json`:

```json
{ "title": "…", "ratio": "9:16", "shots": [
  { "see": "First sip. That face", "frame": "close", "who": 3, "place": "kitchen", "thing": "cup", "act": "sip", "mood": "shocked", "move": "in",
    "say": "Your coffee is bitter. It's not the beans.", "text": "It's not the beans", "promise": true } ] }
```

   - `frame`: wide, medium, close, eyes, over, two, hands, top, thing, screen, text
   - `who`: 1 to 6. Keep one person through the film unless the story has two. `place`: studio, kitchen, office, bedroom, street, outside
   - `act`: rest, talk, hold, sip, point, idea, shrug, wave, type, walk, think
   - `move`: still, in, out, left, right, up, down, shake. `mood`: calm, happy, sad, shocked, angry, thinking
   - `thing`: phone, laptop, cup, box, food, book, plant, money, clock, shirt, cat, car, key, bulb, camera, bag. Take the nearest one; the exact object goes into `see`.
   - `promise: true` on the shot where the viewer learns what they will get. Leave `sec` out: the time comes from the words.
   - The end must keep what the opening promised. Every shot must be something this person can film with what they have.
4. `firstthree plan plan.json -o board.html`. Change what is marked `!`, unless there is a reason to keep it, and say the reason.
5. Hand over the page (it plays as a film, and the button saves a video), and one sentence: which shot to film first and why.

6. If they want real pictures: the page has a *Make it real* part for their own OpenAI or fal key. If you have an image tool yourself, use the page's 3D frame as the reference image, keep framing, pose and light, and pass the first picture along so the person stays the same. Never ask for a key in the chat, and never put one into a file. Only invented people, or people who agreed.

## They have a video

1. `firstthree film video.mp4 -o film.html`. Add `--words file.srt` if there are subtitles or you can transcribe.
2. Ask for the retention chart. If they send a screenshot, read 10 or more points off it, more where it bends, say that you read them by eye, and pass `--curve "0:100 1:82 …"`.
3. Tell them three things: what a viewer has seen and heard at 3 seconds; the biggest drop, with its shot and words; one change to try. **The curve shows when, not why.** Call your reason a guess, and give a way to test it: the same video with only that shot changed.

Never predict views, reach or retention. This tool measures; it does not know what will go viral.
