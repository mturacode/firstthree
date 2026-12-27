<p align="center"><a href="https://mturacode.github.io/firstthree/"><img src="docs/film.webp" alt="A 3D film: a woman stares at you, You have 3 seconds. Then they scroll. So plan the opening." width="100%"></a></p>

<h1 align="center">firstthree</h1>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-2b50d8?style=flat-square" alt="MIT license">
  <img src="https://img.shields.io/badge/dependencies-0-218a56?style=flat-square" alt="No dependencies">
  <img src="https://img.shields.io/badge/node-20%2B-2b50d8?style=flat-square" alt="Node 20 or newer">
</p>

<p align="center"><a href="README.zh-CN.md">简体中文</a> · <a href="https://mturacode.github.io/firstthree/">Open it</a> · <a href="#install">Install</a> · <a href="#how-well-does-it-work">How well does it work?</a> · <a href="#limits">Limits</a></p>

See your video before you shoot it. Then see which shot people left on.

<p align="center"><img src="docs/make.png" alt="The editor: a 3D film on the left, and pictures to pick the actor, the place and the object" width="820"></p>

**Before.** Pick an actor, a place and an object. Type what is said. It plays as a small film with real camera moves, and every shot gets its time from its words. Save it as a video and send it to whoever films or pays. It also tells you what a program can know:

- when viewers learn what they will get
- that the opening is a greeting, and not yet a reason to stay
- that somebody watching muted has learned nothing after 3 seconds
- that a line needs 4 seconds to say, and has 2

**Make it real.** Every 3D frame can become a photograph with the same framing, pose and light, and every photograph a clip. The example film comes with its pictures. For your own shots, enter your OpenAI key (pictures) or fal key (clips) in the page. The key goes straight from your browser to the service, is never saved, and you pay the service directly.

<p align="center"><img src="docs/real.webp" alt="Five 3D frames, and below them five photographs with the same framing, pose and light" width="820"></p>

**After.** Drop in the finished video. It is cut into its shots, on your computer. Type a few points off your retention chart, like `0:100 1:82 3:61`, and the real drop is pinned to the shot and the words.

<p align="center"><img src="docs/check.png" alt="A retention curve with one drop, and the shot that was on screen" width="820"></p>

[Open it in the browser](https://mturacode.github.io/firstthree/). No account, nothing uploaded. English, 中文 and Türkçe.

## Install

```sh
# Claude Code, typed as messages
/plugin marketplace add mturacode/firstthree
/plugin install firstthree@firstthree

# Codex
codex plugin marketplace add mturacode/firstthree
codex plugin add firstthree@firstthree
```

> Make a 20 second film about my bakery's new bread.

Your agent offers three openings that differ in kind, writes the plan, checks it and hands you the film. By hand:

```sh
npx github:mturacode/firstthree plan plan.json
npx github:mturacode/firstthree film video.mp4 --curve "0:100 1:82 2:70 3:61 5:55" --words video.srt
```

Reading a video on the command line needs ffmpeg. The browser page needs nothing.

6 actors, 6 places, 16 objects, 11 things to do, 6 faces, 11 framings, 8 camera moves. All modelled in code with [three.js](https://threejs.org), so there is no asset to load and nothing to license.

## How well does it work?

Every curve falls, so "the line goes down here" means little. A drop counts only when people leave much faster than just before and after.

I made up 400 films for each number, and planted a moment where some of the viewers leave within a second. Found by firstthree / found by simply taking the steepest step:

| Viewers | False alarm on an even curve | 5% leave | 10% leave | 20% leave |
|---|---|---|---|---|
| 300 | 6.3% | 26% / 45% | 64% / 79% | 95% / 97% |
| 1,000 | 0.5% | 31% / 60% | 88% / 87% | 100% / 98% |
| 10,000 | 0% | 89% / 62% | 100% / 84% | 100% / 99% |

The steepest step always names a moment, also when there is none. With few viewers and a small drop it finds more, and you can't tell when it is wrong.

**Cuts:** 142 of 145 found in 30 made-up films, 0 false, 0.02 s off on average. I also looked at ten real short videos: in nine the clear cuts were right.

`npm run bench` repeats the numbers.

## Limits

- **It shows when people left, not why.** Film the shot again, change only that, and compare.
- It predicts nothing. No score, no "viral" percentage. Research can estimate engagement from a video alone ([SnapUGC](https://github.com/dasongli1/SnapUGC_Engagement), 90,000 videos), but an estimate is not your audience.
- In the tenth real video, a fast music clip, it missed many cuts. It also misses soft fades, and jump cuts where little changes.
- Speaking time assumes 2.7 words or 4.5 Chinese characters a second. Read it aloud; you may be faster.
- Pictures from a model can still get hands, objects or the person's face wrong. The five above were made in one go, with no retries. I tested your-own-key pictures and clips against stand-in services, not with a paid key.
- The film needs a browser with WebGL. A saved video has pictures and words on screen, but no voice.
- A curve read by eye is as good as your eye.

MIT. three.js is bundled, see [THIRD-PARTY.md](THIRD-PARTY.md).
