#!/usr/bin/env python3
"""
Setup Git hooks for automatic changelog updates.

This script installs custom Git hooks that:
1. Auto-update CHANGELOG.md on each commit
2. Enforce conventional commit format (optional)

Usage:
    python scripts/setup-git-hooks.py
    python scripts/setup-git-hooks.py --uninstall
"""

import sys
import shutil
from pathlib import Path
import argparse


def install_hooks() -> bool:
    """
    Install Git hooks from .git-hooks/ to .git/hooks/
    
    Returns:
        True if successful
    """
    project_root = Path(__file__).parent.parent
    hooks_source = project_root / '.git-hooks'
    hooks_target = project_root / '.git' / 'hooks'
    
    if not hooks_source.exists():
        print("❌ .git-hooks directory not found")
        return False
    
    if not hooks_target.exists():
        print("❌ .git/hooks directory not found (is this a Git repo?)")
        return False
    
    # Install hooks
    installed = []
    
    for hook_file in hooks_source.glob('*'):
        if hook_file.is_file():
            hook_name = hook_file.name
            target = hooks_target / hook_name
            
            # Copy hook
            shutil.copy2(hook_file, target)
            
            # Make executable (Unix-like systems)
            try:
                target.chmod(0o755)
            except:
                pass
            
            installed.append(hook_name)
            print(f"✅ Installed: {hook_name}")
    
    if installed:
        print()
        print(f"✅ Installed {len(installed)} Git hook(s)")
        print()
        print("Hooks installed:")
        for hook in installed:
            print(f"  - {hook}")
        print()
        print("These hooks will now run automatically on:")
        print("  - pre-commit: Before each commit (updates CHANGELOG.md)")
        return True
    else:
        print("⚠️  No hooks found in .git-hooks/")
        return False


def uninstall_hooks() -> bool:
    """
    Remove installed Git hooks.
    
    Returns:
        True if successful
    """
    project_root = Path(__file__).parent.parent
    hooks_source = project_root / '.git-hooks'
    hooks_target = project_root / '.git' / 'hooks'
    
    if not hooks_target.exists():
        print("❌ .git/hooks directory not found")
        return False
    
    # Remove hooks
    removed = []
    
    for hook_file in hooks_source.glob('*'):
        if hook_file.is_file():
            hook_name = hook_file.name
            target = hooks_target / hook_name
            
            if target.exists():
                target.unlink()
                removed.append(hook_name)
                print(f"✅ Removed: {hook_name}")
    
    if removed:
        print()
        print(f"✅ Removed {len(removed)} Git hook(s)")
        return True
    else:
        print("⚠️  No hooks to remove")
        return False


def check_hooks_status() -> None:
    """Check which hooks are currently installed."""
    project_root = Path(__file__).parent.parent
    hooks_source = project_root / '.git-hooks'
    hooks_target = project_root / '.git' / 'hooks'
    
    if not hooks_target.exists():
        print("❌ .git/hooks directory not found")
        return
    
    print("📋 Git Hooks Status:")
    print()
    
    if not hooks_source.exists():
        print("⚠️  No .git-hooks directory found")
        return
    
    for hook_file in hooks_source.glob('*'):
        if hook_file.is_file():
            hook_name = hook_file.name
            target = hooks_target / hook_name
            
            if target.exists():
                print(f"  ✅ {hook_name} - INSTALLED")
            else:
                print(f"  ❌ {hook_name} - NOT INSTALLED")


def main():
    parser = argparse.ArgumentParser(
        description='Setup Git hooks for automatic changelog updates'
    )
    parser.add_argument(
        '--uninstall',
        action='store_true',
        help='Remove installed Git hooks'
    )
    parser.add_argument(
        '--status',
        action='store_true',
        help='Check which hooks are installed'
    )
    
    args = parser.parse_args()
    
    if args.status:
        check_hooks_status()
        return 0
    
    if args.uninstall:
        print("🗑️  Uninstalling Git hooks...")
        print()
        success = uninstall_hooks()
    else:
        print("🔧 Installing Git hooks...")
        print()
        success = install_hooks()
    
    return 0 if success else 1


if __name__ == '__main__':
    sys.exit(main())
