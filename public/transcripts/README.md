# Approved lesson transcripts

Skillified first checks this folder for a reviewed transcript matching the exact YouTube video ID. If none is present, it attempts to retrieve the video's available YouTube caption track in any language.

## Add a transcript

1. Obtain or prepare a transcript that Skillified is permitted to use.
2. Include cue timestamps that match the YouTube video's timeline.
3. Save it here using the exact 11-character YouTube video ID as the filename:
   - `VIDEO_ID.vtt` (WebVTT), or
   - `VIDEO_ID.srt` (SubRip).
4. Commit the file to this folder and deploy the updated site.

Example WebVTT:

```vtt
WEBVTT

00:00:00.000 --> 00:00:04.000
नमस्ते, आज हम डिजिटल मार्केटिंग सीखेंगे।

00:00:04.000 --> 00:00:08.000
सबसे पहले हम इसके मुख्य सिद्धांत समझेंगे।
```

Skillified extracts only cues inside the lesson's configured start/end timestamps. It then translates that extracted segment into English, verifies that every timestamp remains present in the same order, and generates the test from the translated segment only.

Do not add guessed, generated, or unrelated transcript text. If no caption track or approved transcript is available, Skillified must stop and explain that the transcript is missing rather than create generic questions.

This folder intentionally contains no sample transcript, so a placeholder cannot accidentally be used as course content.
