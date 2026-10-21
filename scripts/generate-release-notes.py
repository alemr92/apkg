#!/usr/bin/env python3
"""
Generate Release Notes from CHANGELOG.md for a specific version.

Usage:
    python scripts/generate-release-notes.py v2.2.0
"""

import sys
import re
from pathlib import Path


def extract_version_changelog(changelog_path: Path, version: str) -> str:
    """
    Extract changelog section for a specific version.
    
    Args:
        changelog_path: Path to CHANGELOG.md
        version: Version to extract (e.g., "v2.2.0" or "2.2.0")
        
    Returns:
        Markdown content for that version's changes
    """
    # Normalize version (remove 'v' prefix if present)
    version_clean = version.lstrip('v')
    
    if not changelog_path.exists():
        return f"No CHANGELOG.md found at {changelog_path}"
    
    content = changelog_path.read_text(encoding='utf-8')
    
    # Try to find version section
    # Pattern: ## [2.2.0] or ## [2.2.0] - Description
    pattern = rf'## \[{re.escape(version_clean)}\].*?(?=\n## \[|\Z)'
    
    match = re.search(pattern, content, re.DOTALL)
    
    if match:
        section = match.group(0)
        # Remove the heading itself to avoid duplication
        section = re.sub(r'^## \[.*?\].*?\n', '', section).strip()
        return section
    
    # Fallback: try with 'v' prefix
    pattern_v = rf'## \[v{re.escape(version_clean)}\].*?(?=\n## \[|\Z)'
    match_v = re.search(pattern_v, content, re.DOTALL)
    
    if match_v:
        section = match_v.group(0)
        section = re.sub(r'^## \[.*?\].*?\n', '', section).strip()
        return section
    
    return f"No changelog found for version {version}"


def generate_release_notes(version: str) -> str:
    """
    Generate complete release notes for a version.
    
    Args:
        version: Version string (e.g., "v2.2.0")
        
    Returns:
        Formatted release notes as markdown
    """
    changelog_path = Path(__file__).parent.parent / 'CHANGELOG.md'
    
    # Extract changelog section
    changelog = extract_version_changelog(changelog_path, version)
    
    # Build release notes
    notes = f"""# APKG {version}

{changelog}

---

## 📥 Installation

### Python Package
```bash
pip install apkg=={version.lstrip('v')}
```

### From Source
```bash
git clone https://github.com/your-org/apkg.git
cd apkg
git checkout {version}
pip install -e .
```

## 📚 Documentation

- [User Guide](https://apkg.readthedocs.io/)
- [API Reference](https://apkg.readthedocs.io/api/)
- [Examples](https://github.com/your-org/apkg/tree/main/examples)

## 🐛 Bug Reports

Found a bug? [Open an issue](https://github.com/your-org/apkg/issues/new)

## 🙏 Contributors

Thank you to all contributors who made this release possible!

---

**Full Changelog**: https://github.com/your-org/apkg/compare/v{version.lstrip('v')}...HEAD
"""
    
    return notes


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python generate-release-notes.py <version>")
        print("Example: python generate-release-notes.py v2.2.0")
        sys.exit(1)
    
    version = sys.argv[1]
    notes = generate_release_notes(version)
    print(notes)
