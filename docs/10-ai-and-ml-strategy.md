# AI and ML strategy

Author: Victor Ibhafidon
Licence: MIT

Implemented: no AI. The rules are deterministic on purpose. RAG thresholds,
confidence bands and escalation are transparent, testable and explainable in
the meeting. A leader must be able to defend every red in the room.

Roadmap, in order of value:

1. **Anomaly flagging.** A metric inside target but moving the wrong way for
   three weeks gets an early warning before it turns red.
2. **Confidence calibration.** Compare past confidence scores with outcomes
   and show owners their own optimism bias.
3. **Meeting summary.** Draft the conclude recap from solved issues and new
   to-dos for the leader to approve. Human approves, nothing sends itself.
4. **Issue clustering.** Group recurring issues to surface root causes.

Guardrails for any of the above: suggestions only, owner confirms, every
automated number labelled with its source, no silent edits to reported data.
