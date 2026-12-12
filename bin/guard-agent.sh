#!/usr/bin/env bash
# PreToolUse guard on Agent while a convoy is active: only the pinned roster may be spawned.
# Registered by convoy's SKILL.md frontmatter for the rest of the session.
# Ships in the plugin's bin/; invoked by absolute ${CLAUDE_PLUGIN_ROOT} path.
roster='rutter:(scout|builder|reviewer|auditor|sweeper|drill|verifier)'
raw=$(cat)
tool=$(printf '%s' "$raw" | sed -n 's/.*"tool_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)
[ "$tool" = "Agent" ] || exit 0
type=$(printf '%s' "$raw" | sed -n 's/.*"subagent_type"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)
if printf '%s' "$type" | grep -qxE "$roster"; then exit 0; fi
case "$type" in
  rutter:*) why="'$type' is not on convoy's roster" ;;
  *) why="got '$type'; a bare or built-in name is a different agent" ;;
esac
echo "convoy: spawn a roster agent - subagent_type must be one of ${roster//|/, } ($why). Their model, effort, and tools are pinned in the rutter plugin's agents/ directory." >&2
exit 2
