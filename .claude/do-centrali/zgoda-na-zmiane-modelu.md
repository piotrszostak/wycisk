---
rodzaj: ustawienie
cel: wzór
dlaczego: Zasada ogólna każe agentowi samemu przełączać model na początku sesji, a wpis z gwiazdką na liście „ask” pyta o to za każdym razem.
---

```json
{
  "permissions": {
    "ask": [
      "mcp__ccd_session_mgmt__archive_session",
      "mcp__ccd_session_mgmt__clear_session",
      "mcp__ccd_session_mgmt__delete_session",
      "mcp__ccd_session_mgmt__detach_session",
      "mcp__ccd_session_mgmt__export_transcript",
      "mcp__ccd_session_mgmt__get_session",
      "mcp__ccd_session_mgmt__get_usage",
      "mcp__ccd_session_mgmt__list_events",
      "mcp__ccd_session_mgmt__list_sessions",
      "mcp__ccd_session_mgmt__search_session_transcripts",
      "mcp__ccd_session_mgmt__send_message",
      "mcp__ccd_session_mgmt__set_remote_control",
      "mcp__ccd_session_mgmt__set_session_effort",
      "mcp__ccd_session_mgmt__set_session_fast_mode",
      "mcp__ccd_session_mgmt__set_session_output_style",
      "mcp__ccd_session_mgmt__set_session_permission_mode",
      "mcp__ccd_session_mgmt__set_session_title",
      "mcp__ccd_session_mgmt__stop_session",
      "mcp__ccd_session_mgmt__unarchive_session"
    ]
  }
}
```

Uwaga dla edytora: do omówienia przed przejęciem. Fragment tylko dopisuje wpisy, więc sam nic nie zmieni: z listy `ask` trzeba jeszcze ręcznie usunąć `mcp__ccd_session_mgmt__*`, we wzorze i w istniejących projektach. Lista celowo pomija `set_session_model`. Nowe narzędzie tej grupy trzeba będzie dopisać ręcznie.

Sprawdzenie: w projekcie próbnym zmiana modelu przechodzi bez okna, a `delete_session` i `send_message` dalej pytają. Nie wiadomo, czy aplikacja nie pyta o zmianę modelu także sama z siebie; wtedy zmiana nic nie da.
