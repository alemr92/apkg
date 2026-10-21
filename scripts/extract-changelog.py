#!/usr/bin/env python3
"""
Extract changelog section for a specific version from CHANGELOG.md.

Usage:
    python scripts/extract-changelog.py v2.2.0
"""

import sys
import re
from pathlib import Path


def extract_changelog(version: str) -> str:
    """
    Extract changelog section for a specific version.
    
    Args:
        version: Version to extract (e.g., "v2.2.0" or "2.2.0")
        
    Returns:
        Markdown content for that version's changes
    """
    changelog_path = Path(__file__).parent.parent / 'CHANGELOG.md'
    
    # Normalize version (remove 'v' prefix if present)
    version_clean = version.lstrip('v')
    
    if not changelog_path.exists():
        return f"⚠️ CHANGELOG.md not found\n\nRelease {version}"
    
    content = changelog_path.read_text(encoding='utf-8')
    
    # Try to find version section
    # Pattern: ## [2.2.0] or ## [2.2.0] - Description
    pattern = rf'## \[{re.escape(version_clean)}\].*?(?=\n## \[|\Z)'
    
    match = re.search(pattern, content, re.DOTALL)
    
    if match:
        section = match.group(0)
        # Clean up the section
        # Remove the ## heading level (will be added by GitHub release)
        section = re.sub(r'^## \[.*?\]', '', section).strip()
        # Remove "- WIP" or "- Work in Progress" suffixes
        section = re.sub(r'\s*-\s*(WIP|Work in Progress).*$', '', section, flags=re.MULTILINE)
        return section
    
    # Fallback: try with 'v' prefix
    pattern_v = rf'## \[v{re.escape(version_clean)}\].*?(?=\n## \[|\Z)'
    match_v = re.search(pattern_v, content, re.DOTALL)
    
    if match_v:
        section = match_v.group(0)
        section = re.sub(r'^## \[.*?\]', '', section).strip()
        section = re.sub(r'\s*-\s*(WIP|Work in Progress).*$', '', section, flags=re.MULTILINE)
        return section
    
    # If no match, return generic message
    return f"""## What's Changed

Release {version}

See [CHANGELOG.md](https://github.com/your-org/apkg/blob/main/CHANGELOG.md) for full details.
"""


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python extract-changelog.py <version>")
        print("Example: python extract-changelog.py v2.2.0")
        sys.exit(1)
    
    version = sys.argv[1]
    changelog = extract_changelog(version)
    print(changelog)
