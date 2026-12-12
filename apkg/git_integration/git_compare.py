"""Git branch comparison and architecture evolution analysis."""

import json
import tempfile
import shutil
from pathlib import Path
from typing import TYPE_CHECKING, Dict, Any, Optional, List

# GitPython import is deferred (PERF-08): only annotations at import time;
# the concrete classes load inside the methods that use them.
if TYPE_CHECKING:
    from git import Repo


def _load_git():
    from git import GitCommandError, InvalidGitRepositoryError, Repo

    return Repo, InvalidGitRepositoryError, GitCommandError


class GitCompare:
    """Compare architecture between Git branches and commits."""

    def __init__(self, repo: Repo, project_path: str):
        """
        Initialize GitCompare.

        Args:
            repo: GitPython Repo object
            project_path: Path to the project being analyzed
        """
        self.repo = repo
        self.project_path = project_path

    def compare_branches(self, branch1: str, branch2: str, language: str = "java") -> Dict[str, Any]:
        """
        Compare architecture between two branches.

        Args:
            branch1: First branch name
            branch2: Second branch name
            language: Programming language (java or python)

        Returns:
            Comparison results with metrics diff
        """
        # Analyze both branches
        analysis1 = self._analyze_branch(branch1, language)
        analysis2 = self._analyze_branch(branch2, language)

        if not analysis1 or not analysis2:
            return {
                "error": "Failed to analyze one or both branches",
                "branch1": branch1,
                "branch2": branch2,
            }

        # Compare metrics
        return {
            "branch1": branch1,
            "branch2": branch2,
            "comparison": self._compute_diff(analysis1, analysis2),
            "branch1_summary": self._extract_summary(analysis1),
            "branch2_summary": self._extract_summary(analysis2),
        }

    def analyze_evolution(self, max_commits: int = 10, language: str = "java") -> List[Dict[str, Any]]:
        """
        Analyze architecture evolution across commits.

        Args:
            max_commits: Maximum number of commits to analyze
            language: Programming language

        Returns:
            List of analysis results for each commit
        """
        evolution = []
        commits = list(self.repo.iter_commits(max_count=max_commits))

        for commit in commits:
            analysis = self._analyze_commit(commit.hexsha, language)
            if analysis:
                evolution.append(
                    {
                        "commit": {
                            "hash": commit.hexsha[:8],
                            "hash_full": commit.hexsha,
                            "message": commit.message.strip().split("\n")[0],
                            "author": commit.author.name,
                            "date": commit.committed_date,
                        },
                        "analysis": self._extract_summary(analysis),
                    }
                )

        return evolution

    def _analyze_branch(self, branch_name: str, language: str) -> Optional[Dict[str, Any]]:
        """
        Analyze a specific branch by checking it out temporarily.

        Args:
            branch_name: Name of the branch to analyze
            language: Programming language

        Returns:
            Analysis result dict or None if failed
        """
        # Lazy import to avoid circular dependency
        from apkg.pipeline.pipeline import Pipeline

        Repo, _, _ = _load_git()
        temp_dir = None
        try:
            # Create temporary clone to avoid disrupting working directory
            temp_dir = tempfile.mkdtemp(prefix="apkg_git_")
            temp_repo_path = Path(temp_dir) / "repo"

            # Clone to temp directory
            Repo.clone_from(
                self.repo.working_dir, temp_repo_path, branch=branch_name, depth=1  # Shallow clone for speed
            )

            # Analyze the branch. Pipeline.run returns a result envelope
            # ({"model": ..., "errors": ..., "timing": ...}); the comparison
            # code needs the model itself, otherwise every metric is zero.
            pipeline = Pipeline()
            result = pipeline.run(str(temp_repo_path))
            return result.get("model") if isinstance(result, dict) else None

        except Exception as e:
            print(f"Error analyzing branch {branch_name}: {e}")
            return None

        finally:
            # Cleanup temp directory
            if temp_dir:
                shutil.rmtree(temp_dir, ignore_errors=True)

    def _analyze_commit(self, commit_hash: str, language: str) -> Optional[Dict[str, Any]]:
        """
        Analyze a specific commit.

        Args:
            commit_hash: Full commit hash
            language: Programming language

        Returns:
            Analysis result or None
        """
        # Lazy import to avoid circular dependency
        from apkg.pipeline.pipeline import Pipeline

        Repo, _, _ = _load_git()
        temp_dir = None
        try:
            # Create temp directory
            temp_dir = tempfile.mkdtemp(prefix="apkg_git_")
            temp_repo_path = Path(temp_dir) / "repo"

            # Clone and checkout specific commit
            temp_repo = Repo.clone_from(
                self.repo.working_dir,
                temp_repo_path,
            )
            temp_repo.git.checkout(commit_hash)

            # Analyze and unwrap the pipeline result envelope.
            pipeline = Pipeline()
            result = pipeline.run(str(temp_repo_path))
            return result.get("model") if isinstance(result, dict) else None

        except Exception as e:
            print(f"Error analyzing commit {commit_hash}: {e}")
            return None

        finally:
            if temp_dir:
                shutil.rmtree(temp_dir, ignore_errors=True)

    @staticmethod
    def _extract_summary(analysis: Dict[str, Any]) -> Dict[str, Any]:
        """Extract key metrics from the model produced by Pipeline.run.

        The pipeline returns an envelope; tolerate both the envelope and a bare
        model so callers cannot silently turn a real comparison into zeros.
        """
        try:
            if not isinstance(analysis, dict):
                return {}
            if isinstance(analysis.get("model"), dict):
                analysis = analysis["model"]

            entities = analysis.get("entities") or {}
            universal = analysis.get("universal") or {}
            arch = analysis.get("architecture_analysis") or {}
            score_data = arch.get("score") or {}
            smells_data = arch.get("smells") or {}

            classes = universal.get("classes") or []
            components_count = len(classes)
            if components_count == 0:
                components_count = sum(
                    len(entities.get(key, []) or [])
                    for key in ("controllers", "services", "repositories", "dtos", "events")
                )

            methods = universal.get("methods") or []
            total_methods = len(methods)
            if total_methods == 0:
                total_methods = sum(
                    len(entity.get("methods", []) or [])
                    for key in ("controllers", "services", "repositories", "dtos", "events")
                    for entity in (entities.get(key, []) or [])
                )

            detected = smells_data.get("detected") or smells_data.get("smells") or []
            if not isinstance(detected, list):
                detected = []
            if not detected:
                detected = (analysis.get("risks") or {}).get("architectural_smells", []) or []

            layers = analysis.get("layers") or arch.get("layers") or []

            score = score_data.get("overall_score")
            if score is None:
                score = score_data.get("overall")
            if score is None:
                score = (analysis.get("summary") or {}).get("overall_score", 0)

            return {
                "score": score or 0,
                "components": components_count,
                "total_classes": len(classes) or components_count,
                "total_methods": total_methods,
                "avg_complexity": (
                    (analysis.get("summary") or {}).get("average_complexity") or score_data.get("average_complexity", 0)
                ),
                "smells": len(detected),
                "endpoints": len(analysis.get("endpoints") or []),
                "layers": len(layers),
            }
        except Exception as e:
            print(f"Error extracting summary: {e}")
            return {}

    @staticmethod
    def _compute_diff(analysis1: Dict[str, Any], analysis2: Dict[str, Any]) -> Dict[str, Any]:
        """Compute difference between two analyses."""
        summary1 = GitCompare._extract_summary(analysis1)
        summary2 = GitCompare._extract_summary(analysis2)

        # Compute detailed diff with before/after values
        detailed_diff = {}
        for key in summary1:
            val1 = summary1.get(key, 0)
            val2 = summary2.get(key, 0)
            detailed_diff[key] = {
                "before": val1,
                "after": val2,
                "diff": val2 - val1,
                "percent_change": ((val2 - val1) / val1 * 100) if val1 != 0 else 0,
            }

        return detailed_diff

    def analyze_pr(
        self,
        source_branch: str,
        target_branch: str = "main",
        language: str = "java",
    ) -> Dict[str, Any]:
        """
        Analyze the architectural impact of a PR (source → target merge).

        Provides:
        - File-level diff (what changed)
        - Architecture metrics comparison
        - Impact score (low/medium/high/critical)
        - Affected components list
        - Risk assessment

        Args:
            source_branch: The PR branch (feature branch)
            target_branch: The base branch (usually main/master)
            language: Programming language

        Returns:
            PR impact analysis dict
        """
        # Get file-level changes between branches
        file_diff = self._get_branch_file_diff(source_branch, target_branch)

        # Analyze both branches
        target_analysis = self._analyze_branch(target_branch, language)
        source_analysis = self._analyze_branch(source_branch, language)

        if not target_analysis or not source_analysis:
            return {
                "error": "Failed to analyze one or both branches",
                "source_branch": source_branch,
                "target_branch": target_branch,
                "file_diff": file_diff,
            }

        # Compute architecture diff
        arch_diff = self._compute_diff(target_analysis, source_analysis)

        # Identify affected components
        affected = self._identify_affected_components(source_analysis, target_analysis, file_diff)

        # Calculate impact score
        impact = self._calculate_impact_score(arch_diff, file_diff, affected)

        return {
            "source_branch": source_branch,
            "target_branch": target_branch,
            "file_diff": file_diff,
            "architecture_diff": arch_diff,
            "affected_components": affected,
            "impact": impact,
            "target_summary": self._extract_summary(target_analysis),
            "source_summary": self._extract_summary(source_analysis),
        }

    def _get_branch_file_diff(self, source_branch: str, target_branch: str) -> Dict[str, Any]:
        """Get file-level diff between two branches."""
        try:
            # Get merge base
            merge_base = self.repo.merge_base(target_branch, source_branch)
            if not merge_base:
                return {"error": "No common ancestor found", "files": []}

            base_commit = merge_base[0]
            source_commit = self.repo.refs[source_branch].commit

            # Get diff
            diff = base_commit.diff(source_commit)

            files_added = []
            files_modified = []
            files_deleted = []
            files_renamed = []

            for d in diff:
                if d.new_file:
                    files_added.append(d.b_path)
                elif d.deleted_file:
                    files_deleted.append(d.a_path)
                elif d.renamed_file:
                    files_renamed.append({"from": d.a_path, "to": d.b_path})
                else:
                    files_modified.append(d.a_path)

            # Filter to source code only
            code_extensions = {".java", ".py", ".ts", ".js", ".kt"}
            is_code = lambda f: Path(f).suffix in code_extensions

            return {
                "total_files_changed": len(diff),
                "code_files_changed": sum(1 for f in (files_added + files_modified + files_deleted) if is_code(f)),
                "added": files_added,
                "modified": files_modified,
                "deleted": files_deleted,
                "renamed": files_renamed,
            }

        except Exception as e:
            return {"error": str(e), "files": []}

    def _identify_affected_components(
        self,
        source_analysis: Dict[str, Any],
        target_analysis: Dict[str, Any],
        file_diff: Dict[str, Any],
    ) -> List[Dict[str, str]]:
        """Identify which architectural components are affected by changes."""
        affected = []

        # Map changed files to components
        changed_files = set(file_diff.get("added", []) + file_diff.get("modified", []) + file_diff.get("deleted", []))

        # Check entities in source analysis
        entities = source_analysis.get("entities", {})
        for category, items in entities.items():
            if not isinstance(items, list):
                continue
            for item in items:
                item_file = item.get("file", "")
                if any(item_file.endswith(f) or f.endswith(item_file) for f in changed_files if f):
                    affected.append(
                        {
                            "name": item.get("name", "unknown"),
                            "type": category,
                            "file": item_file,
                        }
                    )

        return affected

    def _calculate_impact_score(
        self,
        arch_diff: Dict[str, Any],
        file_diff: Dict[str, Any],
        affected_components: List[Dict[str, str]],
    ) -> Dict[str, Any]:
        """
        Calculate architectural impact score for the PR.

        Scoring:
        - code_files_changed: weight per file
        - components affected: higher weight
        - score/complexity change: architectural significance
        """
        score = 0
        reasons = []

        # Factor 1: Number of code files changed
        code_files = file_diff.get("code_files_changed", 0)
        if code_files > 10:
            score += 30
            reasons.append(f"Large changeset ({code_files} code files)")
        elif code_files > 5:
            score += 15
            reasons.append(f"Medium changeset ({code_files} code files)")
        elif code_files > 0:
            score += 5

        # Factor 2: Components affected
        n_components = len(affected_components)
        if n_components > 5:
            score += 30
            reasons.append(f"Many components affected ({n_components})")
        elif n_components > 2:
            score += 15
            reasons.append(f"Multiple components affected ({n_components})")
        elif n_components > 0:
            score += 5

        # Factor 3: Architecture score change
        score_diff = arch_diff.get("score", {}).get("diff", 0)
        if score_diff < -10:
            score += 25
            reasons.append(f"Architecture score decreased ({score_diff})")
        elif score_diff < -5:
            score += 10
            reasons.append(f"Minor architecture score decrease ({score_diff})")

        # Factor 4: New smells
        smells_diff = arch_diff.get("smells", {}).get("diff", 0)
        if smells_diff > 3:
            score += 20
            reasons.append(f"New architectural smells introduced (+{smells_diff})")
        elif smells_diff > 0:
            score += 10
            reasons.append(f"New smell(s) introduced (+{smells_diff})")

        # Determine severity level
        if score >= 60:
            level = "critical"
        elif score >= 35:
            level = "high"
        elif score >= 15:
            level = "medium"
        else:
            level = "low"

        return {
            "score": min(score, 100),
            "level": level,
            "reasons": reasons,
            "recommendation": self._get_recommendation(level),
        }

    @staticmethod
    def _get_recommendation(level: str) -> str:
        """Get review recommendation based on impact level."""
        recommendations = {
            "critical": "Requires senior architect review. Major architectural changes detected.",
            "high": "Detailed code review recommended. Significant component changes.",
            "medium": "Standard review process. Some architectural impact.",
            "low": "Quick review sufficient. Minimal architectural impact.",
        }
        return recommendations.get(level, "Review recommended.")
