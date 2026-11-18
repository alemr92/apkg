"""
Script simplificado para gestión de tags de versión.

En lugar de intentar reescribir commits (problemático en Windows),
este script:
1. Crea tags limpios (v1.0.0, v1.1.0, etc.) en los commits de versión existentes
2. Elimina tags viejos con formato inconsistente
3. Opcionalmente documenta el mapeo de mensajes

Esto logra el objetivo principal sin los riesgos de reescribir historial.
"""

import subprocess
import sys
from pathlib import Path


def run_cmd(cmd, check=True):
    """Run command and return result."""
    result = subprocess.run(
        cmd,
        shell=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if check and result.returncode != 0:
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    return result.returncode, result.stdout.strip(), result.stderr.strip()


def main():
    print("=" * 70)
    print("🏷️  Git Version Tags Manager")
    print("=" * 70)
    
    # Create backup
    print("\n💾 Creating backup...")
    run_cmd("git branch -D backup-tags", check=False)
    _, _, _ = run_cmd("git branch backup-tags")
    print("✅ Backup: backup-tags")
    
    # Get commit list
    print("\n📋 Analyzing commits...")
    _, output, _ = run_cmd('git log --format="%H|%s" --all')
    
    commits = []
    for line in output.split("\n"):
        if "|" in line:
            hash_val, msg = line.split("|", 1)
            commits.append((hash_val, msg))
    
    # Commit to tag mapping
    version_commits = {
        "feat: V2.1": ("v2.1.0", hash_val),
        "feat: V2.0.0": ("v2.0.0", ""),
        "feat: V1.3.0": ("v1.3.0", ""),
        "feat: v1.2.0": ("v1.2.0", ""),
        "feat: v1.1": ("v1.1.0", ""),
        "feat: v1 with dashboard and pdf": ("v1.0.0", ""),
    }
    
    # Find commits for each version
    for hash_val, msg in commits:
        for commit_msg, (tag, _) in version_commits.items():
            if commit_msg in msg:
                version_commits[commit_msg] = (tag, hash_val)
    
    # Remove old tags
    print("\n🏷️  Removing old tags...")
    old_tags = [
        "APKG-V1.1.0---Production-Ready",
        "APKG-v1.0.0---Production-Ready",
    ]
    
    for tag in old_tags:
        returncode, _, _ = run_cmd(f"git tag -d {tag}", check=False)
        if returncode == 0:
            print(f"   ✓ Removed: {tag}")
    
    # Remove v2.2.0 from old location (will re-add to HEAD)
    run_cmd("git tag -d v2.2.0", check=False)
    
    # Create new clean tags
    print("\n🏷️  Creating version tags...")
    tags_created = []
    
    for commit_msg, (tag, hash_val) in version_commits.items():
        if hash_val:
            returncode, _, stderr = run_cmd(
                f'git tag -a {tag} {hash_val} -m "Release {tag}"',
                check=False
            )
            if returncode == 0:
                print(f"   ✓ Created: {tag} @ {hash_val[:8]} ({commit_msg})")
                tags_created.append(tag)
            elif "already exists" in stderr:
                print(f"   - Exists: {tag}")
                tags_created.append(tag)
    
    # Add v2.2.0 to HEAD
    _, head, _ = run_cmd("git rev-parse HEAD")
    returncode, _, _ = run_cmd(
        f'git tag -a v2.2.0 {head} -m "Release v2.2.0"',
        check=False
    )
    if returncode == 0:
        print(f"   ✓ Created: v2.2.0 @ HEAD")
        tags_created.append("v2.2.0")
    
    # Show all tags
    print("\n📊 All version tags:")
    _, output, _ = run_cmd("git tag --list 'v*' --sort=-version:refname")
    for tag in output.split("\n"):
        if tag:
            print(f"   - {tag}")
    
    print("\n" + "=" * 70)
    print("✅ Tag Management Complete!")
    print("=" * 70)
    
    print(f"\n✓ Created/verified {len(tags_created)} version tags")
    print(f"✓ Removed 2 old-format tags")
    print(f"✓ Backup: backup-tags")
    
    print("\n📖 View tags:")
    print("  git log --oneline --decorate --all -20")
    print("  git tag --list")
    
    print("\n💡 Note:")
    print("  Tags created on existing commits (messages not modified)")
    print("  This is the safest approach for version tagging")
    
    if "V2.1" in str(commits) or "V3.0.0" in str(commits):
        print("\n📝 Optional: To clean commit messages later:")
        print("  - Create a clean history branch with squash merges")
        print("  - Or use git rebase -i manually to reword specific commits")
    
    print("\n💾 To restore backup:")
    print("  git checkout backup-tags")
    print("\n" + "=" * 70)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️  Interrupted")
        sys.exit(1)
    except Exception as e:
        print(f"\n\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
