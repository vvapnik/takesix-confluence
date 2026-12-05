# Atlassian Marketplace listing

Text and answers for the listing of TakeSix for Confluence, kept here so the next version starts from them. Field limits change: check each one in the listing form.

## App details

- **Name:** TakeSix for Confluence
- **Hosting:** Cloud (Forge app `ari:cloud:ecosystem::app/d8a7ec7e-ffdd-4995-ac7a-6bcd2182f782`, production environment)
- **Payment model:** Free
- **Category:** Charts & diagramming; also Documentation
- **Logo:** `logo-144.png` (144 × 144)
- **Tagline:** Diagrams you can click into, stored in the page, never leaving Confluence
- **Summary:** Show a TakeSix diagram on a Confluence page: six blocks per screen, and any block opens into six more. The diagram stays in the page. Runs on Atlassian, no permissions.

## Highlights

1. **One screen of six, then deeper**
   A big system, plan or process shows at most six blocks at a time. Readers click a block to open it and use the breadcrumb to go back, so a page carries the whole structure without a wall of text.
   *Screenshot: the top level of a diagram on a Confluence page.*

2. **Made by your AI agent**
   TakeSix is an open JSON format that AI agents write well: Claude Code, Codex, Cursor and other MCP clients get it from the TakeSix skill. Paste the result into the macro, or load the `.takesix.json` file.
   *Screenshot: the macro settings with a document pasted and checked.*

3. **Nothing leaves Confluence**
   The diagram is saved in the macro, inside the page, and follows its permissions and history. The app makes no outside requests and asks for no permissions: it qualifies for Runs on Atlassian.
   *Screenshot: a nested level with the breadcrumb.*

## More details

TakeSix for Confluence is the free, open-source way to put TakeSix diagrams into Confluence Cloud.

- Insert the macro with `/TakeSix`, paste a `.takesix.json` document or load it from a file. The settings check the document before saving.
- The macro grows to fit the diagram, so readers never scroll inside it; a fixed height is an option.
- Light and dark themes follow Confluence.
- The source is MIT-licensed on GitHub: teams can review it or run their own copy.

TakeSix itself is an open format and set of libraries: takesix.vapnik.de.

## Links

- **Documentation:** https://takesix.vapnik.de/confluence/
- **Privacy policy:** https://takesix.vapnik.de/confluence/#privacy
- **End user terms:** https://takesix.vapnik.de/confluence/#terms
- **Support:** https://github.com/vvapnik/takesix-confluence/issues
- **Source:** https://github.com/vvapnik/takesix-confluence

## Privacy & Security tab

Draft answers; the questionnaire's wording decides the exact form.

- **Does the app store end-user data outside Atlassian?** No. The app has no storage, no backend and no external hosts.
- **Does the app process personal data?** No. The app reads only its own macro configuration (the diagram document the user pasted). It calls no Atlassian API, has no scopes, and receives no user identity.
- **Data egress / remote hosts:** None. No `external` permissions, no remotes. Every deploy reports the version as eligible for Runs on Atlassian.
- **Data residency:** Not applicable: the app stores nothing; the diagram lives in the Confluence page.
- **Scopes requested and why:** None.
- **Content Security Policy:** `styles: unsafe-inline`, because the diagram viewer positions blocks with inline style attributes. No external scripts, fonts or images.
- **Analytics / tracking:** None in the app.
- **Logging:** Only what the Forge platform collects; the app logs nothing.
- **Third-party subprocessors:** None besides Atlassian.
- **Security contact:** GitHub issues, or a private security advisory on the repository.
- **Data deletion:** Deleting the macro or the page deletes the diagram; uninstalling the app leaves no data with the publisher, because none is held.

## Before submitting

- [ ] Partner (vendor) account created and verified.
- [ ] App deployed to **production** and installed on the test site.
- [ ] Sharing enabled for the app in the developer console (Distribution).
- [ ] Three screenshots from Confluence, as listed under Highlights.
- [ ] takesix.vapnik.de/confluence/ live; GitHub repository public.
