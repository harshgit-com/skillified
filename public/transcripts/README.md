# Approved lesson transcripts

Skillified first checks this folder for a reviewed transcript matching the exact YouTube video ID. If none is present, it falls back to YouTube captions.

## Add a transcript

1. Obtain or prepare a transcript that Skillified is permitted to use.
2. Include cue timestamps that match the YouTube video's timeline.
3. Save it here using the exact 11-character YouTube video ID as the filename:
   - `VIDEO_ID.vtt` (WebVTT), or
   - `VIDEO_ID.srt` (SubRip).
4. Commit the file to the repository and deploy the updated site.

Example WebVTT:

```vtt
WEBVTT

00:00:00.000 --> 00:00:04.000
Welcome to this lesson.

00:00:04.000 --> 00:00:08.000
Today we will cover the basics.
```

The transcript is sliced using the lesson start/end timestamps before assessment generation. Do not add guessed, generated, or unrelated transcript text: questions are grounded only in the matching transcript segment. Keep transcripts in English for the current English guided-course catalogue.

This folder intentionally contains no sample transcript, so a placeholder cannot accidentally be used as course content.
