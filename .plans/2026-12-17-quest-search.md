# Quest Search keyboard — aerobeat-web-ui-mj4k

Derrick reports no text or results after typing and pressing Enter on Quest 3. Approved local work only. Owner session-a07bbd2f-006c-4f3f-b7e9-2cfe5bfbd7f1; tracker keys live-query and submit-query. No design changes.

1. Trace Search from the canvas to the focused native search input. SDK e3307663 listens for input, blur, search, beforeinput line breaks and keydown, not composition or change. Actual headset events remain unknown.
2. Cover missing system keyboard events with the existing SDK validator. Preserve regular Enter, cancellation and cleanup.
3. Build with assembly 7d85fec6 on Spark-D. Exercise Guest Search, capture text and results, and review independently.
4. Document the verified scope here and give Derrick headset steps. Do not publish Latest without approval.
