# Changelog

## Unreleased

- Removed: Hebrew. Its language tag and letters are no longer treated as right-to-left
- Fixed: `localizeDigits` no longer changes digits inside emails and links
- Demo: the help sentence and phone field use the digits of the language
- README: how to turn phone numbers back before saving or dialling them

## 0.1.0 - 2026-12-22

First version.

- Convert digits between Western, Arabic and Persian, with a default for each language
- Read numbers written with any of those digits; optional South Asian grouping
- Check whether a language is right-to-left and detect the direction of text
- Keep phones, prices, emails, links and English words in order inside right-to-left sentences
- CSS classes for spacing, alignment, arrows and left-to-right form fields
- Demo form in Arabic, Hebrew, Urdu, Persian, Dari and Pashto
