/**
 * A backup file exactly as T-19's first format (format version 1, schema version 1) writes it, frozen
 * as text. Never change it: every later build must still import it, upgrading its rows through the
 * schema migrations (FR-10.d). Its rows match the version 1 sample rows in `sampleRows.ts`.
 */
export const BACKUP_FORMAT_1_SAMPLE = `{
  "app": "gentle-day",
  "formatVersion": 1,
  "schemaVersion": 1,
  "exportedAt": "2026-11-20T07:15:00.000Z",
  "tables": {
    "settings": [
      {
        "key": "lastBackupAt",
        "value": "2026-11-01T08:00:00.000Z"
      }
    ],
    "interviewAnswers": [
      {
        "questionId": "energy",
        "values": [
          "calm"
        ]
      }
    ],
    "picks": [
      {
        "day": "2026-11-19",
        "ref": {
          "kind": "idea",
          "ideaId": "body-001"
        },
        "status": "open",
        "carriedCount": 0,
        "shrunk": false,
        "id": 1
      }
    ],
    "tasks": [
      {
        "title": "Water the plants",
        "schedule": {
          "kind": "once",
          "day": "2026-11-20"
        },
        "paused": false,
        "id": 1
      }
    ],
    "ideaStates": [
      {
        "ideaId": "body-001",
        "saved": true,
        "hidden": false
      }
    ],
    "ideaLog": [
      {
        "ideaId": "body-001",
        "kind": "tried",
        "day": "2026-11-19",
        "id": 1
      }
    ],
    "ideaEdits": [
      {
        "ideaId": "body-001",
        "title": "A slower walk"
      }
    ],
    "ownIdeas": [
      {
        "id": "own:1",
        "draft": true,
        "title": "Learn to juggle"
      }
    ],
    "reflections": [
      {
        "day": "2026-11-19",
        "questionId": "small-joy",
        "text": "The light on the water."
      }
    ],
    "openedDays": [
      {
        "day": "2026-11-19"
      }
    ]
  }
}`
