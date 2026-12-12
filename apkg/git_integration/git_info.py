"""Git repository information retrieval."""

import subprocess
from datetime import datetime
from typing import Optional, Dict, Any, List

# GitPython import is deferred (PERF-08): types only at import time; the
# concrete Repo class is loaded by callers that already hold a repo object.
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from git import Repo

# Records are separated by ASCII unit separators so commit subjects (which
# may contain almost anything) cannot break the batch parse.
_FIELD_SEP = "\x1f"
_RECORD_SEP = "\x1e"


def _git_log_recent(repo_root: str, max_count: int) -> list[dict[str, Any]]:
    """Read the last ``max_count`` commits with their touched files in one pass.

    ``GitPython`` resolves ``commit.stats.files`` lazily per commit, which
    spawns a subprocess per commit and dominates the Git stage (measured
    6,3 s for 50 commits on this repo). A single ``git log --name-only``
    returns the same fields in ~0,1 s. Returns ``[]`` on any failure so
    callers keep their current "bounded history" contract.
    """
    fmt = "%H%x1f%h%x1f%an%x1f%ct%x1f%s%x1e"
    try:
        proc = subprocess.run(
            [
                "git",
                "-C",
                repo_root,
                "log",
                f"-n{max_count}",
                "--format=" + fmt,
                "--name-only",
            ],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=30,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return []
    if proc.returncode != 0 or not proc.stdout:
        return []

    # git emits "<header>\x1e\n\n<files>\n<header>\x1e…": the record separator
    # comes *before* the file list, so each commit's files live in the chunk
    # that follows its header. Parse by walking header/file segments in order
    # instead of splitting naively on the separator.
    commits: list[dict[str, Any]] = []
    for segment in proc.stdout.split(_RECORD_SEP):
        lines = [line for line in segment.splitlines() if line.strip()]
        if not lines:
            continue
        head, files = lines[0], lines[1:]
        fields = head.split(_FIELD_SEP)
        if len(fields) < 5:
            # File list of the previous commit. The next header starts inside
            # this segment (git emits header, separator, files, next header…),
            # so split at the first header-looking line and hand the remainder
            # back as a fresh header segment.
            idx = next((i for i, line in enumerate(lines) if _FIELD_SEP in line), None)
            if commits:
                commits[-1]["files"].extend(lines[:idx] if idx is not None else lines)
            if idx is None:
                continue
            head, files = lines[idx], lines[idx + 1 :]
            fields = head.split(_FIELD_SEP)
            if len(fields) < 5:
                continue
        try:
            timestamp = int(fields[3])
        except ValueError:
            continue
        commits.append(
            {
                "hash": fields[1],
                "hash_full": fields[0],
                "message": fields[4],
                "author": fields[2],
                "date": datetime.fromtimestamp(timestamp).isoformat(),
                "files": files,
            }
        )
    return commits


class GitInfo:
    """Retrieves information from a Git repository."""

    def __init__(self, repo: Repo):
        """
        Initialize GitInfo with a repository.

        Args:
            repo: GitPython Repo object
        """
        self.repo = repo

    def get_current_branch(self) -> str:
        """Get the name of the current branch."""
        try:
            return self.repo.active_branch.name
        except TypeError:
            # Detached HEAD state
            return "HEAD (detached)"
        except Exception:
            return "unknown"

    def get_last_commit(self) -> Dict[str, Any]:
        """
        Get information about the last commit.

        Returns:
            Dict with commit info (hash, message, author, date)
        """
        try:
            commit = self.repo.head.commit
            return {
                "hash": commit.hexsha[:8],  # Short hash
                "hash_full": commit.hexsha,
                "message": commit.message.strip(),
                "author": commit.author.name,
                "author_email": commit.author.email,
                "date": datetime.fromtimestamp(commit.committed_date).isoformat(),
                "date_relative": self._get_relative_time(commit.committed_date),
            }
        except Exception as e:
            return {
                "hash": "N/A",
                "hash_full": "N/A",
                "message": "No commits yet",
                "author": "N/A",
                "author_email": "N/A",
                "date": None,
                "date_relative": "N/A",
            }

    def get_branches(self, limit: int = 50) -> List[Dict[str, Any]]:
        """
        Get list of all branches.

        Args:
            limit: Maximum number of branches to return

        Returns:
            List of dicts with branch info
        """
        branches = []
        try:
            for branch in list(self.repo.branches)[:limit]:
                is_current = branch.name == self.get_current_branch()
                try:
                    last_commit = branch.commit
                    branches.append(
                        {
                            "name": branch.name,
                            "is_current": is_current,
                            "last_commit": {
                                "hash": last_commit.hexsha[:8],
                                "message": last_commit.message.strip().split("\n")[0],  # First line only
                                "author": last_commit.author.name,
                                "date": datetime.fromtimestamp(last_commit.committed_date).isoformat(),
                            },
                        }
                    )
                except Exception:
                    branches.append(
                        {
                            "name": branch.name,
                            "is_current": is_current,
                            "last_commit": None,
                        }
                    )
        except Exception:
            pass
        return branches

    def get_commit_history(self, max_count: int = 20) -> List[Dict[str, Any]]:
        """
        Get commit history for current branch.

        Args:
            max_count: Maximum number of commits to retrieve

        Returns:
            List of commit info dicts
        """
        commits = []
        try:
            for commit in list(self.repo.iter_commits(max_count=max_count)):
                commits.append(
                    {
                        "hash": commit.hexsha[:8],
                        "hash_full": commit.hexsha,
                        "message": commit.message.strip().split("\n")[0],  # First line
                        "message_full": commit.message.strip(),
                        "author": commit.author.name,
                        "author_email": commit.author.email,
                        "date": datetime.fromtimestamp(commit.committed_date).isoformat(),
                        "date_relative": self._get_relative_time(commit.committed_date),
                    }
                )
        except Exception:
            pass
        return commits

    def get_recent_commits(self, max_count: int = 50) -> List[Dict[str, Any]]:
        """Return recent commits with the source files each commit touched.

        The hotspot endpoint previously expected a ``recent_commits`` key that
        ``get_full_info`` never produced, so every project returned an empty
        hotspot list. Reading the history with one ``git log --name-only``
        subprocess keeps it bounded (no PyDriller) and avoids GitPython's
        per-commit subprocess fan-out, which dominated the Git stage.
        """
        root = str(getattr(self.repo, "working_tree_dir", None) or "")
        commits = _git_log_recent(root, max(1, max_count))
        return commits[:max_count]

    def get_repo_status(self) -> Dict[str, Any]:
        """
        Get repository status (modified files, untracked, etc.).

        Returns:
            Dict with status info
        """
        try:
            return {
                "is_dirty": self.repo.is_dirty(),
                "untracked_files": len(self.repo.untracked_files),
                "modified_files": len([item.a_path for item in self.repo.index.diff(None)]),
                "staged_files": len([item.a_path for item in self.repo.index.diff("HEAD")]),
            }
        except Exception:
            return {
                "is_dirty": False,
                "untracked_files": 0,
                "modified_files": 0,
                "staged_files": 0,
            }

    def get_full_info(self) -> Dict[str, Any]:
        """
        Get complete Git repository information.

        Returns:
            Dict with all Git info
        """
        return {
            "is_git_repo": True,
            "current_branch": self.get_current_branch(),
            "last_commit": self.get_last_commit(),
            "status": self.get_repo_status(),
            "recent_commits": self.get_recent_commits(max_count=50),
            "repo_root": str(self.repo.working_dir),
        }

    @staticmethod
    def _get_relative_time(timestamp: int) -> str:
        """Convert Unix timestamp to relative time string."""
        now = datetime.now()
        commit_date = datetime.fromtimestamp(timestamp)
        diff = now - commit_date

        if diff.days > 365:
            years = diff.days // 365
            return f"{years} year{'s' if years > 1 else ''} ago"
        elif diff.days > 30:
            months = diff.days // 30
            return f"{months} month{'s' if months > 1 else ''} ago"
        elif diff.days > 0:
            return f"{diff.days} day{'s' if diff.days > 1 else ''} ago"
        elif diff.seconds > 3600:
            hours = diff.seconds // 3600
            return f"{hours} hour{'s' if hours > 1 else ''} ago"
        elif diff.seconds > 60:
            minutes = diff.seconds // 60
            return f"{minutes} minute{'s' if minutes > 1 else ''} ago"
        else:
            return "just now"
