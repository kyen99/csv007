# Product Mission

## Problem

CSV files are everywhere, but existing tools are built for humans only. AI agents that need to read or edit CSV data are forced to parse raw files themselves or drive a GUI — neither is reliable or ergonomic. Humans and agents rarely share the same workflow on the same file.

## Target Users

- **Human users** who want a fast, local CSV viewer/editor with a familiar spreadsheet grid
- **AI agents** that need structured, scriptable access to CSV data via CLI (JSON in/out)
- **Developers and knowledge workers** who pair with agents on data tasks and want both interfaces on the same files

## Solution

csv007 is a desktop CSV viewer and editor designed equally for humans and AI agents.

Humans get a spreadsheet grid with click/keyboard editing. Agents get a JSON-first CLI with headless file operations and attach mode that routes to the open GUI session. Both share the same core CSV engine, write through to disk immediately, and treat row 1 as column headers by default.

The key differentiator is dual-audience design from the start — not a spreadsheet with a bolt-on API, but two first-class interfaces (GUI + CLI) over one canonical file model.
