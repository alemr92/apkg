#!/usr/bin/env python3
"""
Auto-commit script with conventional commits and changelog generation.

Usage:
    python scripts/auto-commit.py --type feat --message "add radar charts to PDFs"
    python scripts/auto-commit.py -t fix -m "handle empty files in parser"
    python scripts/auto-commit.py --type docs --message "update CI/CD guide" --no-changelog
"""

import sys
import subprocess
import argparse
from pathlib import Path
from datetime import datetime
import json


# Conventional Commit types
COMMIT_TYPES = {
    'feat': 'Added',       # New feature
    'fix': 'Fixed',        # Bug fix
    'docs': 'Documentation',  # Documentation only
    'style': 'Changed',    # Code style (formatting, etc)
    'refactor': 'Changed', # Code refactoring
    'perf': 'Performance', # Performance improvement
    'test': 'Tests',       # Adding/updating tests
    'build': 'Build',      # Build system changes
    'ci': 'CI/CD',         # CI/CD changes
    'chore': 'Maintenance', # Maintenance tasks
    'revert': 'Reverted',  # Revert previous commit
}


def run_command(cmd: list[str], capture: bool = True) -> tuple[int, str]:
    """
    Run a shell command and return (exit_code, output).
    
    Args:
        cmd: Command as list of strings
        capture: Whether to capture output
        
    Returns:
        (exit_code, output) tuple
    """
    try:
        if capture:
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                check=False
            )
            return result.returncode, result.stdout + result.stderr
        else:
            result = subprocess.run(cmd, check=False)
            return result.returncode, ""
    except Exception as e:
        return 1, str(e)


def get_git_status() -> tuple[list[str], list[str], list[str]]:
    """
    Get current git status.
    
    Returns:
        (modified, untracked, staged) tuple of file lists
    """
    # Get modified files
    code, output = run_command(['git', 'status', '--porcelain'])
    
    if code != 0:
        return [], [], []
    
    modified = []
    untracked = []
    staged = []
    
    for line in output.strip().split('\n'):
        if not line:
            continue
        
        status = line[:2]
        filename = line[3:].strip()
        
        if status[0] in ('M', 'A', 'D', 'R', 'C'):
            staged.append(filename)
        elif status[1] == 'M':
            modified.append(filename)
        elif status == '??':
            untracked.append(filename)
    
    return modified, untracked, staged


def stage_files(files: list[str] = None) -> bool:
    """
    Stage files for commit.
    
    Args:
        files: List of files to stage, or None for all changes
        
    Returns:
        True if successful
    """
    if files:
        code, _ = run_command(['git', 'add'] + files)
    else:
        code, _ = run_command(['git', 'add', '-A'])
    
    return code == 0


def update_changelog(commit_type: str, message: str) -> bool:
    """
    Update CHANGELOG.md with new entry.
    
    Args:
        commit_type: Type of commit (feat, fix, etc)
        message: Commit message
        
    Returns:
        True if successful
    """
    changelog_path = Path(__file__).parent.parent / 'CHANGELOG.md'
    
    if not changelog_path.exists():
        print("⚠️  CHANGELOG.md not found, skipping update")
        return True
    
    content = changelog_path.read_text(encoding='utf-8')
    
    # Find the WIP section
    if '## [2.2.0] - WIP' not in content:
        print("⚠️  No WIP section found in CHANGELOG.md, skipping update")
        return True
    
    # Determine category
    category = COMMIT_TYPES.get(commit_type, 'Changed')
    
    # Create changelog entry
    entry = f"- {message.capitalize()}"
    
    # Find the category section within WIP
    category_header = f"### {category}"
    
    if category_header in content:
        # Add to existing category
        lines = content.split('\n')
        new_lines = []
        added = False
        
        for i, line in enumerate(lines):
            new_lines.append(line)
            
            if line.strip() == category_header and not added:
                # Find next blank line and insert before it
                j = i + 1
                while j < len(lines) and lines[j].strip():
                    new_lines.append(lines[j])
                    j += 1
                
                new_lines.append(entry)
                added = True
                
                # Add remaining lines
                for k in range(j, len(lines)):
                    new_lines.append(lines[k])
                break
        
        content = '\n'.join(new_lines)
    else:
        # Create new category section
        # Find WIP section and add category
        wip_marker = '## [2.2.0] - WIP'
        wip_index = content.find(wip_marker)
        
        if wip_index != -1:
            # Find next section or end
            next_section = content.find('\n### ', wip_index + len(wip_marker))
            
            if next_section == -1:
                next_section = content.find('\n## ', wip_index + len(wip_marker))
            
            if next_section != -1:
                # Insert before next section
                new_section = f"\n### {category}\n\n{entry}\n"
                content = content[:next_section] + new_section + content[next_section:]
            else:
                # Append at end
                content += f"\n### {category}\n\n{entry}\n"
    
    # Write back
    changelog_path.write_text(content, encoding='utf-8')
    print(f"✅ Updated CHANGELOG.md ({category}: {message})")
    
    # Stage the changelog
    stage_files(['CHANGELOG.md'])
    
    return True


def create_commit(commit_type: str, message: str, scope: str = None, breaking: bool = False) -> bool:
    """
    Create a git commit with conventional commit format.
    
    Args:
        commit_type: Type of commit (feat, fix, etc)
        message: Commit message
        scope: Optional scope (e.g., 'parser', 'ui')
        breaking: Whether this is a breaking change
        
    Returns:
        True if successful
    """
    # Build commit message
    commit_msg = commit_type
    
    if scope:
        commit_msg += f"({scope})"
    
    if breaking:
        commit_msg += "!"
    
    commit_msg += f": {message}"
    
    # Create commit
    code, output = run_command(['git', 'commit', '-m', commit_msg])
    
    if code == 0:
        print(f"✅ Commit created: {commit_msg}")
        return True
    else:
        print(f"❌ Commit failed: {output}")
        return False


def main():
    parser = argparse.ArgumentParser(
        description='Auto-commit with conventional commits and changelog updates'
    )
    parser.add_argument(
        '-t', '--type',
        required=True,
        choices=list(COMMIT_TYPES.keys()),
        help='Commit type (feat, fix, docs, etc.)'
    )
    parser.add_argument(
        '-m', '--message',
        required=True,
        help='Commit message (without type prefix)'
    )
    parser.add_argument(
        '-s', '--scope',
        help='Commit scope (e.g., parser, ui, ci)'
    )
    parser.add_argument(
        '-b', '--breaking',
        action='store_true',
        help='Mark as breaking change'
    )
    parser.add_argument(
        '--no-changelog',
        action='store_true',
        help='Skip changelog update'
    )
    parser.add_argument(
        '-f', '--files',
        nargs='+',
        help='Specific files to commit (default: all changes)'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='Show what would be done without doing it'
    )
    
    args = parser.parse_args()
    
    # Check git status
    modified, untracked, staged = get_git_status()
    
    if not modified and not untracked and not staged:
        print("⚠️  No changes to commit")
        return 0
    
    print("📝 Current changes:")
    if staged:
        print(f"  Staged: {len(staged)} files")
    if modified:
        print(f"  Modified: {len(modified)} files")
    if untracked:
        print(f"  Untracked: {len(untracked)} files")
    print()
    
    if args.dry_run:
        print("🔍 DRY RUN - No changes will be made")
        print()
        print(f"Would create commit: {args.type}")
        if args.scope:
            print(f"  Scope: {args.scope}")
        print(f"  Message: {args.message}")
        if not args.no_changelog:
            print(f"  Would update CHANGELOG.md")
        return 0
    
    # Stage files
    if not staged:
        print("📦 Staging files...")
        if args.files:
            success = stage_files(args.files)
            print(f"  Staged: {', '.join(args.files)}")
        else:
            success = stage_files()
            print(f"  Staged: all changes")
        
        if not success:
            print("❌ Failed to stage files")
            return 1
        print()
    
    # Update changelog
    if not args.no_changelog:
        print("📝 Updating CHANGELOG.md...")
        update_changelog(args.type, args.message)
        print()
    
    # Create commit
    print("💾 Creating commit...")
    success = create_commit(
        args.type,
        args.message,
        args.scope,
        args.breaking
    )
    
    if success:
        print()
        print("✅ Auto-commit successful!")
        print()
        print("Next steps:")
        print("  git push")
        return 0
    else:
        return 1


if __name__ == '__main__':
    sys.exit(main())
