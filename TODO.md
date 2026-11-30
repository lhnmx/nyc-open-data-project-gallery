# TODO / Known issues

Running list of smaller issues found while testing. Roadmap phases live in the project plan; this file is for
follow-ups that aren't blocking.

## Verification

- **Copy-link success path is untested in automation.** In the automated Chrome session both the
  clipboard API and the `execCommand` fallback fail (no focus / user gesture), so only the failure
  message was verified. Check a real click copies the link.
