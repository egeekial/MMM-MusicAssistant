# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed
- Radio streams now show the current track's album and cover when Music Assistant
  provides them, instead of no album and the station's logo.
- Recover after a network drop: the connection is pinged every 30s and dropped
  (then reconnected) if the server stops answering or a command times out.
  Previously a Wi-Fi blip could leave the module silently frozen until restart.

## [1.0.0] - 2026-06-13

### Added
- Initial release: now-playing card (artist, album, song, total/elapsed/remaining
  time), smooth local-ticking progress bar, album art via the Music Assistant
  image proxy, and a "Next up" queue list.
- Pinned + auto-fallback player selection.
- `background` and `beside` layouts; hides itself when nothing is playing.
