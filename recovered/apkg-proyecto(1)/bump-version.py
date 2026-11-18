#!/usr/bin/env python3
"""
Bump version in pyproject.toml and package.json.

Usage:
    python scripts/bump-version.py 2.2.0
    python scripts/bump-version.py --major  # 2.1.0 -> 3.0.0
    python scripts/bump-version.py --minor  # 2.1.0 -> 2.2.0
    python scripts/bump-version.py --patch  # 2.1.0 -> 2.1.1
"""

import sys
import re
import json
from pathlib import Path
from typing import Tuple


def parse_version(version_str: str) -> Tuple[int, int, int]:
    """Parse version string into (major, minor, patch) tuple."""
    match = re.match(r'v?(\d+)\.(\d+)\.(\d+)', version_str)
    if not match:
        raise ValueError(f"Invalid version format: {version_str}")
    return tuple(map(int, match.groups()))


def bump_version(current: str, bump_type: str) -> str:
    """
    Bump version based on type.
    
    Args:
        current: Current version (e.g., "2.1.0")
        bump_type: "major", "minor", or "patch"
        
    Returns:
        New version string
    """
    major, minor, patch = parse_version(current)
    
    if bump_type == 'major':
        return f"{major + 1}.0.0"
    elif bump_type == 'minor':
        return f"{major}.{minor + 1}.0"
    elif bump_type == 'patch':
        return f"{major}.{minor}.{patch + 1}"
    else:
        raise ValueError(f"Invalid bump type: {bump_type}")


def update_pyproject_toml(new_version: str) -> bool:
    """Update version in pyproject.toml."""
    pyproject_path = Path(__file__).parent.parent / 'pyproject.toml'
    
    if not pyproject_path.exists():
        print(f"⚠️  {pyproject_path} not found")
        return False
    
    content = pyproject_path.read_text(encoding='utf-8')
    
    # Pattern: version = "2.1.0"
    new_content = re.sub(
        r'version\s*=\s*"[^"]+"',
        f'version = "{new_version}"',
        content
    )
    
    if content == new_content:
        print(f"⚠️  No version found in {pyproject_path}")
        return False
    
    pyproject_path.write_text(new_content, encoding='utf-8')
    print(f"✅ Updated {pyproject_path}")
    return True


def update_package_json(new_version: str) -> bool:
    """Update version in package.json."""
    package_path = Path(__file__).parent.parent / 'frontend' / 'package.json'
    
    if not package_path.exists():
        print(f"⚠️  {package_path} not found")
        return False
    
    try:
        package_data = json.loads(package_path.read_text(encoding='utf-8'))
        package_data['version'] = new_version
        
        # Write with pretty formatting
        package_path.write_text(
            json.dumps(package_data, indent=2, ensure_ascii=False) + '\n',
            encoding='utf-8'
        )
        
        print(f"✅ Updated {package_path}")
        return True
    except json.JSONDecodeError as e:
        print(f"⚠️  Error parsing {package_path}: {e}")
        return False


def update_apkg_init(new_version: str) -> bool:
    """Update __version__ in apkg/__init__.py."""
    init_path = Path(__file__).parent.parent / 'apkg' / '__init__.py'
    
    if not init_path.exists():
        print(f"⚠️  {init_path} not found")
        return False
    
    content = init_path.read_text(encoding='utf-8')
    
    # Pattern: __version__ = "2.1.0"
    new_content = re.sub(
        r'__version__\s*=\s*["\'][^"\']+["\']',
        f'__version__ = "{new_version}"',
        content
    )
    
    if content == new_content:
        print(f"⚠️  No __version__ found in {init_path}")
        return False
    
    init_path.write_text(new_content, encoding='utf-8')
    print(f"✅ Updated {init_path}")
    return True


def get_current_version() -> str:
    """Get current version from pyproject.toml."""
    pyproject_path = Path(__file__).parent.parent / 'pyproject.toml'
    
    if not pyproject_path.exists():
        return "0.0.0"
    
    content = pyproject_path.read_text(encoding='utf-8')
    match = re.search(r'version\s*=\s*"([^"]+)"', content)
    
    if match:
        return match.group(1)
    
    return "0.0.0"


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python bump-version.py <version|--major|--minor|--patch>")
        print("\nExamples:")
        print("  python bump-version.py 2.2.0")
        print("  python bump-version.py --major")
        print("  python bump-version.py --minor")
        print("  python bump-version.py --patch")
        sys.exit(1)
    
    arg = sys.argv[1]
    
    # Determine new version
    if arg.startswith('--'):
        bump_type = arg.lstrip('-')
        current_version = get_current_version()
        print(f"📌 Current version: {current_version}")
        
        try:
            new_version = bump_version(current_version, bump_type)
        except ValueError as e:
            print(f"❌ Error: {e}")
            sys.exit(1)
    else:
        new_version = arg.lstrip('v')
    
    print(f"🔄 Bumping version to: {new_version}")
    print()
    
    # Update all version files
    success = True
    success &= update_pyproject_toml(new_version)
    success &= update_package_json(new_version)
    success &= update_apkg_init(new_version)
    
    if success:
        print()
        print(f"✅ All version files updated to {new_version}")
        print()
        print("Next steps:")
        print(f"  1. git add -A")
        print(f"  2. git commit -m 'chore: bump version to {new_version}'")
        print(f"  3. git tag -a v{new_version} -m 'Release v{new_version}'")
        print(f"  4. git push origin main --tags")
    else:
        print()
        print("⚠️  Some version files could not be updated")
        sys.exit(1)
