from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


def _confidence(present: bool, strong: bool = True) -> float:
    if not present:
        return 0.0
    return 0.95 if strong else 0.8


@dataclass(frozen=True, slots=True)
class Detector:
    root: Path

    def __init__(self, root: str | Path):
        object.__setattr__(self, "root", Path(root))

    def detect(self) -> dict:
        """
        Detect project language, build tools, and frameworks.

        V1 heuristics are intentionally simple and file-based.
        """
        frameworks: list[dict] = []

        pom = self.root / "pom.xml"
        gradle = self.root / "build.gradle"
        gradle_kts = self.root / "build.gradle.kts"

        has_maven = pom.is_file()
        has_gradle = gradle.is_file() or gradle_kts.is_file()

        build_tool: dict | None = None
        if has_maven:
            build_tool = {"name": "Maven", "confidence": _confidence(True)}
        elif has_gradle:
            build_tool = {"name": "Gradle", "confidence": _confidence(True)}

        # Language: infer Java from presence of any *.java file.
        has_java = False
        if self.root.exists():
            try:
                has_java = any(self.root.rglob("*.java"))
            except OSError:
                has_java = False

        language_name = "Java" if has_java else None
        language_conf = _confidence(has_java)

        # Frameworks: Spring Boot from dependency markers in pom/gradle files.
        spring_boot = False
        if has_maven:
            try:
                txt = pom.read_text(encoding="utf-8", errors="ignore")
                spring_boot = "org.springframework.boot" in txt or "spring-boot-starter" in txt
            except OSError:
                spring_boot = False
        if not spring_boot and has_gradle:
            for gf in (gradle, gradle_kts):
                if gf.is_file():
                    try:
                        txt = gf.read_text(encoding="utf-8", errors="ignore")
                        if "org.springframework.boot" in txt or "spring-boot" in txt:
                            spring_boot = True
                            break
                    except OSError:
                        continue

        if spring_boot:
            frameworks.append({"name": "Spring Boot", "confidence": _confidence(True)})

        return {
            "language": {"name": language_name, "confidence": language_conf},
            "build_tool": build_tool,
            "frameworks": frameworks,
        }

