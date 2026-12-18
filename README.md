# PMG Next — 8.5.4

Adaptive Layers and Touch UI update. The root is the deployable static website; serve over HTTP(S).

- PMG_8_5_4_Standalone.html: standalone editor.
- PMG_8_5_4_Build_Source.zip: editable source reconstructed from the supplied standalone; Python 3 build.py generates the web and standalone editions.
- PMG_8_5_4_QA.zip: QA report, screenshots, JSON test results and repeatable browser checks.
- PMG_8_5_4_QA_Report.md: test scope and limitations. Its no-GitHub-change statement describes the earlier local handoff; the repository update was requested afterward.

73 assertions passed in four original Chrome headless runs. Real phone gestures, narrow phone widths, Safari/Firefox, download round trips and offline cache migration were not tested. See the QA report.

Legacy hashed assets remain for browser cache compatibility. Existing tabs may need to close before the new service worker activates.
