#!/usr/bin/env python3
"""
Auto-update CHANGELOG.md based on git commits since last tag.

Usage:
    python scripts/update-changelog.py
    python scripts/update-changelog.py --version 2.2.0
    python scripts/update-changelog.py --since v2.1.0
"""

import sys
import re
import subprocess
from pathlib import Path
from datetime import datetime
from typing import List, Dict
from collections import defaultdict


def get_last_tag() -> str:
    """Get the last git tag."""
    try:
        result = subprocess.run(
            ['git', 'describe', '--tags', '--abbrev=0'],
            capture_output=True,
            text=True,
            check=True
        )
        return result.stdout.strip()
    except subprocess.CalledProcessError:
        return None


def get_commits_since(since_ref: str = None) -> List[str]:
    """Get commit messages since a specific ref (tag or commit)."""
    cmd = ['git', 'log', '--pretty=format:%s']
    
    if since_ref:
        cmd.append(f'{since_ref}..HEAD')
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        commits = result.stdout.strip().split('\n')
        return [c for c in commits if c]  # Filter empty
    except subprocess.CalledProcessError:
        return []


def categorize_commit(message: str) -> tuple[str, str]:
    """
    Categorize commit message using Conventional Commits format.
    
    Returns:
        (category, description) tuple
    """
    # Conventional Commits pattern: type(scope): description
    match = re.match(r'^(\w+)(?:\([^)]+\))?: (.+)$', message)
    
    if match:
        commit_type = match.group(1).lower()
        description = match.group(2)
        
        # Map commit type to category
        category_map = {
            'feat': 'Added',
            'fix': 'Fixed',
            'docs': 'Documentation',
            'style': 'Changed',
            'refactor': 'Changed',
            'perf': 'Performance',
            'test': 'Tests',
            'chore': 'Maintenance',
            'build': 'Build',
            'ci': 'CI/CD',
        }
        
        category = category_map.get(commit_type, 'Changed')
        return category, description
    
    # Fallback for non-conventional commits
    message_lower = message.lower()
    if message_lower.startswith('add'):
        return 'Added', message
    elif message_lower.startswith('fix'):
        return 'Fixed', message
    elif message_lower.startswith('update') or message_lower.startswith('change'):
        return 'Changed', message
    elif message_lower.startswith('remove') or message_lower.startswith('delete'):
        return 'Removed', message
    else:
        return 'Changed', message


def generate_changelog_section(version: str, commits: List[str]) -> str:
    """
    Generate a changelog section from commits.
    
    Args:
        version: Version number (e.g., "2.2.0")
        commits: List of commit messages
        
    Returns:
        Formatted changelog section
    """
    # Categorize commits
    categorized = defaultdict(list)
    
    for commit in commits:
        category, description = categorize_commit(commit)
        categorized[category].append(description)
    
    # Build changelog section
    today = datetime.now().strftime('%Y-%m-%d')
    lines = [
        f"## [{version}] - {today}",
        ""
    ]
    
    # Preferred order for categories
    category_order = [
        'Added',
        'Changed',
        'Fixed',
        'Removed',
        'Performance',
        'Security',
        'Documentation',
        'Tests',
        'Build',
        'CI/CD',
        'Maintenance'
    ]
    
    for category in category_order:
        if category in categorized:
            lines.append(f"### {category}")
            lines.append("")
            
            for description in categorized[category]:
                lines.append(f"- {description}")
            
            lines.append("")
    
    return '\n'.join(lines)


def update_changelog_file(new_section: str) -> bool:
    """
    Update CHANGELOG.md by inserting new section at the top.
    
    Args:
        new_section: New changelog section to insert
        
    Returns:
        True if successful
    """
    changelog_path = Path(__file__).parent.parent / 'CHANGELOG.md'
    
    if not changelog_path.exists():
        print(f"⚠️  {changelog_path} not found")
        return False
    
    content = changelog_path.read_text(encoding='utf-8')
    
    # Find where to insert (after the header, before first version)
    # Pattern: Look for first "## [" which marks a version section
    match = re.search(r'\n(## \[)', content)
    
    if match:
        insert_pos = match.start(1)
        new_content = content[:insert_pos] + new_section + '\n\n' + content[insert_pos:]
    else:
        # No existing versions, append after header
        new_content = content + '\n\n' + new_section
    
    changelog_path.write_text(new_content, encoding='utf-8')
    print(f"✅ Updated {changelog_path}")
    return True


if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(description='Update CHANGELOG.md from git commits')
    parser.add_argument('--version', help='Version number for new section (e.g., 2.2.0)')
    parser.add_argument('--since', help='Git ref to get commits since (e.g., v2.1.0)')
    parser.add_argument('--dry-run', action='store_true', help='Print changelog without updating file')
    
    args = parser.parse_args()
    
    # Determine version
    version = args.version
    if not version:
        # Try to infer from current version and bump patch
        from pathlib import Path
        pyproject_path = Path(__file__).parent.parent / 'pyproject.toml'
        if pyproject_path.exists():
            content = pyproject_path.read_text()
            match = re.search(r'version\s*=\s*"([^"]+)"', content)
            if match:
                current = match.group(1)
                major, minor, patch = map(int, current.split('.'))
                version = f"{major}.{minor}.{patch + 1}"
    
    if not version:
        print("❌ Could not determine version. Use --version flag.")
        sys.exit(1)
    
    # Determine commits to include
    since_ref = args.since
    if not since_ref:
        since_ref = get_last_tag()
    
    if since_ref:
        print(f"📌 Getting commits since: {since_ref}")
    else:
        print(f"📌 Getting all commits (no previous tag found)")
    
    commits = get_commits_since(since_ref)
    
    if not commits:
        print("⚠️  No commits found")
        sys.exit(0)
    
    print(f"📝 Found {len(commits)} commits")
    print()
    
    # Generate changelog section
    changelog_section = generate_changelog_section(version, commits)
    
    if args.dry_run:
        print("=" * 60)
        print(changelog_section)
        print("=" * 60)
    else:
        print(changelog_section)
        print()
        
        # Update file
        if update_changelog_file(changelog_section):
            print()
            print(f"✅ CHANGELOG.md updated with version {version}")
            print()
            print("Next steps:")
            print(f"  1. Review CHANGELOG.md")
            print(f"  2. git add CHANGELOG.md")
            print(f"  3. git commit -m 'docs: update CHANGELOG for v{version}'")
        else:
            print("❌ Failed to update CHANGELOG.md")
            sys.exit(1)
