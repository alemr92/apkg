from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from pathlib import Path

from apkg.errors import ErrorCode, ErrorCollector


def _confidence(present: bool, strong: bool = True) -> float:
    if not present:
        return 0.0
    return 0.95 if strong else 0.8


_LANGUAGE_BY_EXTENSION = {
    ".java": "Java",
    ".py": "Python",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".mjs": "JavaScript",
    ".cjs": "JavaScript",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".mts": "TypeScript",
    ".cts": "TypeScript",
    ".go": "Go",
    ".rs": "Rust",
    ".c": "C",
    ".h": "C",
    ".cpp": "C++",
    ".cc": "C++",
    ".cxx": "C++",
    ".hpp": "C++",
    ".hh": "C++",
    ".hxx": "C++",
}

_LANGUAGE_PRIORITY = ["Java", "Python", "JavaScript", "TypeScript", "Go", "Rust", "C++", "C"]


def _language_rank(language_name: str) -> int:
    try:
        return _LANGUAGE_PRIORITY.index(language_name)
    except ValueError:
        return len(_LANGUAGE_PRIORITY)


def _detect_build_tool(root: Path) -> dict | None:
    pom = root / "pom.xml"
    gradle = root / "build.gradle"
    gradle_kts = root / "build.gradle.kts"

    if pom.is_file():
        return {"name": "Maven", "confidence": _confidence(True)}
    if gradle.is_file() or gradle_kts.is_file():
        return {"name": "Gradle", "confidence": _confidence(True)}
    return None


def _collect_language_counts(root: Path) -> Counter[str]:
    language_counts: Counter[str] = Counter()
    if not root.exists():
        return language_counts
    try:
        for path in root.rglob("*"):
            if not path.is_file():
                continue
            language_name = _LANGUAGE_BY_EXTENSION.get(path.suffix.lower())
            if language_name:
                language_counts[language_name] += 1
    except OSError:
        language_counts.clear()
    return language_counts


def _has_spring_boot_markers(path: Path) -> bool:
    if not path.is_file():
        return False
    try:
        txt = path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return False
    return "org.springframework.boot" in txt or "spring-boot" in txt


def _read_build_files(root: Path) -> str:
    """Concatenate text of all known build/config descriptor files under root."""
    paths = [
        root / "pom.xml",
        root / "build.gradle",
        root / "build.gradle.kts",
    ]
    # Also scan all pom.xml in sub-modules (multi-module projects)
    try:
        for sub_pom in root.rglob("pom.xml"):
            if sub_pom not in paths:
                paths.append(sub_pom)
    except OSError:
        pass
    parts: list[str] = []
    for p in paths:
        if p.is_file():
            try:
                parts.append(p.read_text(encoding="utf-8", errors="ignore"))
            except OSError:
                pass
    return " ".join(parts).lower()


# (name, list-of-keywords-to-search-in-build-files, human-purpose)
_EXTRA_TECH: list[tuple[str, list[str], str]] = [
    ("Apache Kafka",       ["kafka", "spring-kafka"],                             "Mensajería / streaming de eventos"),
    ("Azure",              ["azure", "com.azure", "azure-spring"],                "Servicios cloud Microsoft Azure"),
    ("AWS SDK",            ["aws-sdk", "amazonaws", "spring-cloud-aws"],          "Servicios cloud Amazon Web Services"),
    ("GCP",               ["google-cloud", "com.google.cloud"],                   "Servicios cloud Google Cloud Platform"),
    ("RabbitMQ",          ["rabbitmq", "spring-amqp", "spring-rabbit"],           "Mensajería AMQP"),
    ("ActiveMQ",          ["activemq"],                                           "Mensajería JMS"),
    ("Redis",             ["redis", "spring-data-redis", "jedis", "lettuce-core"],"Caché distribuida"),
    ("Elasticsearch",     ["elasticsearch"],                                      "Motor de búsqueda / analítica"),
    ("MongoDB",           ["mongodb", "spring-data-mongodb"],                    "Base de datos documental"),
    ("PostgreSQL",        ["postgresql"],                                         "Base de datos relacional"),
    ("MySQL",             ["mysql"],                                              "Base de datos relacional"),
    ("OpenAPI Generator", ["openapi-generator", "swagger-codegen"],              "Generación de clientes/DTOs desde spec"),
    ("Spring Security",   ["spring-security", "starter-security"],               "Autenticación y autorización"),
    ("Flyway",            ["flyway"],                                             "Migraciones de base de datos"),
    ("Liquibase",         ["liquibase"],                                          "Migraciones de base de datos"),
    ("Spring Actuator",   ["actuator"],                                           "Métricas y health-checks"),
]


def _detect_frameworks(root: Path) -> list[dict]:
    frameworks: list[dict] = []
    pom = root / "pom.xml"
    gradle = root / "build.gradle"
    gradle_kts = root / "build.gradle.kts"
    if _has_spring_boot_markers(pom) or _has_spring_boot_markers(gradle) or _has_spring_boot_markers(gradle_kts):
        frameworks.append({"name": "Spring Boot", "confidence": _confidence(True)})
    build_text = _read_build_files(root)
    for name, keywords, purpose in _EXTRA_TECH:
        if any(kw in build_text for kw in keywords):
            frameworks.append({"name": name, "confidence": _confidence(True), "purpose": purpose})
    return frameworks


@dataclass(frozen=True, slots=True)
class Detector:
    root: Path

    def __init__(self, root: str | Path):
        object.__setattr__(self, "root", Path(root))

    def detect(self) -> dict:
        return self.detect_safe()

    def detect_safe(self, collector: ErrorCollector | None = None) -> dict:
        """
        Detect project language, build tools, and frameworks.

        V1 heuristics are intentionally simple and file-based.
        Never raises; records errors in collector.
        """
        errors = collector if collector is not None else ErrorCollector()
        if not self.root.exists():
            errors.add_error(
                ErrorCode.INVALID_001,
                f"Repository path does not exist: {self.root}",
                file=str(self.root),
            )
            return _empty_detection()

        try:
            return self._detect_impl()
        except Exception as e:
            errors.add_error(ErrorCode.DET_001, str(e), file=str(self.root))
            return _empty_detection()

    def _detect_impl(self) -> dict:
        build_tool = _detect_build_tool(self.root)
        language_counts = _collect_language_counts(self.root)

        languages = [
            {
                "name": language_name,
                "confidence": _confidence(True, strong=count > 1),
                "file_count": count,
            }
            for language_name, count in sorted(
                language_counts.items(),
                key=lambda item: (-item[1], _language_rank(item[0]), item[0]),
            )
        ]

        language_name = languages[0]["name"] if languages else None
        language_conf = languages[0]["confidence"] if languages else 0.0
        frameworks = _detect_frameworks(self.root)

        return {
            "language": {"name": language_name, "confidence": language_conf},
            "languages": languages,
            "build_tool": build_tool,
            "frameworks": frameworks,
        }


def _empty_detection() -> dict:
    return {
        "language": {"name": None, "confidence": 0.0},
        "build_tool": None,
        "frameworks": [],
    }
