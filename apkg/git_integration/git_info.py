"""Git repository information retrieval."""

from datetime import datetime
from typing import Optional, Dict, Any, List
from git import Repo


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
                    branches.append({
                        "name": branch.name,
                        "is_current": is_current,
                        "last_commit": {
                            "hash": last_commit.hexsha[:8],
                            "message": last_commit.message.strip().split('\n')[0],  # First line only
                            "author": last_commit.author.name,
                            "date": datetime.fromtimestamp(last_commit.committed_date).isoformat(),
                        }
                    })
                except Exception:
                    branches.append({
                        "name": branch.name,
                        "is_current": is_current,
                        "last_commit": None,
                    })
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
                commits.append({
                    "hash": commit.hexsha[:8],
                    "hash_full": commit.hexsha,
                    "message": commit.message.strip().split('\n')[0],  # First line
                    "message_full": commit.message.strip(),
                    "author": commit.author.name,
                    "author_email": commit.author.email,
                    "date": datetime.fromtimestamp(commit.committed_date).isoformat(),
                    "date_relative": self._get_relative_time(commit.committed_date),
                })
        except Exception:
            pass
        return commits

    def get_recent_commits(self, max_count: int = 50) -> List[Dict[str, Any]]:
        """Return recent commits with the source files each commit touched.

        The hotspot endpoint previously expected a ``recent_commits`` key that
        ``get_full_info`` never produced, so every project returned an empty
        hotspot list. GitPython is already a dependency; keeping this bounded
        avoids adding PyDriller and limits history walks.
        """
        commits: List[Dict[str, Any]] = []
        try:
            for commit in self.repo.iter_commits(max_count=max_count):
                try:
                    files = list((commit.stats.files or {}).keys())
                except Exception:
                    files = []
                commits.append({
                    "hash": commit.hexsha[:8],
                    "hash_full": commit.hexsha,
                    "message": commit.message.strip().split("\n")[0],
                    "author": commit.author.name,
                    "date": datetime.fromtimestamp(commit.committed_date).isoformat(),
                    "files": files,
                })
        except Exception:
            return []
        return commits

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
