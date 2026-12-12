"""Git repository detection."""

import os
from pathlib import Path
from typing import Optional

# GitPython import is deferred (PERF-08): importing this module must not pay
# ~200ms of GitPython at API cold start; it loads on first real use.
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from git import Repo


class GitDetector:
    """Detects if a project is a Git repository."""

    @staticmethod
    def is_git_repo(project_path: str) -> bool:
        """
        Check if the project path is inside a Git repository.

        Args:
            project_path: Absolute path to the project directory

        Returns:
            True if it's a Git repo, False otherwise
        """
        try:
            from git import InvalidGitRepositoryError, Repo

            _ = Repo(project_path, search_parent_directories=True)
            return True
        except InvalidGitRepositoryError:
            return False
        except Exception:
            return False

    @staticmethod
    def get_repo_root(project_path: str) -> Optional[str]:
        """
        Get the root directory of the Git repository.

        Args:
            project_path: Absolute path to the project directory

        Returns:
            Absolute path to the Git repo root, or None if not a Git repo
        """
        try:
            from git import Repo

            repo = Repo(project_path, search_parent_directories=True)
            return str(repo.working_dir)
        except Exception:
            return None

    @staticmethod
    def get_repo(project_path: str) -> Optional[Repo]:
        """
        Get the Git repository object.

        Args:
            project_path: Absolute path to the project directory

        Returns:
            GitPython Repo object, or None if not a Git repo
        """
        try:
            from git import Repo

            return Repo(project_path, search_parent_directories=True)
        except Exception:
            return None
