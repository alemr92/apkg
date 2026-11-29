from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable

from .java_parser import JavaParser
from .python_parser import PythonParser
from .typescript_parser import TypeScriptParser


def _normalize_language_name(language_name: str | None) -> str:
	return str(language_name or "").strip().lower()


def _normalize_extension(extension: str) -> str:
	extension = str(extension or "").strip().lower()
	if not extension:
		return ""
	return extension if extension.startswith(".") else f".{extension}"


@dataclass(slots=True)
class LanguageRegistry:
	_entries: dict[str, dict[str, Any]] = field(default_factory=dict)

	def __post_init__(self) -> None:
		if "java" not in self._entries:
			self._entries["java"] = {"factory": JavaParser, "extensions": (".java",)}
		if "python" not in self._entries:
			self._entries["python"] = {"factory": PythonParser, "extensions": (".py",)}
		if "typescript" not in self._entries:
			self._entries["typescript"] = {
				"factory": TypeScriptParser,
				"extensions": (".ts", ".tsx", ".mts", ".cts"),
			}
		if "javascript" not in self._entries:
			self._entries["javascript"] = {
				"factory": TypeScriptParser,
				"extensions": (".js", ".jsx", ".mjs", ".cjs"),
			}

	def register(
		self,
		language_name: str,
		parser_factory: Callable[[], Any],
		*,
		extensions: tuple[str, ...] | None = None,
	) -> None:
		key = _normalize_language_name(language_name)
		if not key:
			raise ValueError("language_name must not be empty")
		if extensions is None:
			current_entry = self._entries.get(key)
			current_extensions = current_entry.get("extensions", ()) if isinstance(current_entry, dict) else ()
			extensions = tuple(str(item) for item in current_extensions if isinstance(item, str))
		normalized_extensions = tuple(
			extension for extension in (_normalize_extension(item) for item in (extensions or ())) if extension
		)
		self._entries[key] = {"factory": parser_factory, "extensions": normalized_extensions}

	def supports(self, language_name: str | None) -> bool:
		return _normalize_language_name(language_name) in self._entries

	def languages(self) -> tuple[str, ...]:
		"""Return the registered language identifiers in stable order."""
		return tuple(sorted(self._entries))

	def get_parser(self, language_name: str | None = None) -> Any:
		key = _normalize_language_name(language_name)
		entry = self._entries.get(key) or self._entries.get("java")
		factory = entry.get("factory") if isinstance(entry, dict) else None
		if factory is None:
			return JavaParser()
		parser = factory()
		return parser if parser is not None else JavaParser()

	def extensions_for(self, language_name: str | None = None) -> tuple[str, ...]:
		key = _normalize_language_name(language_name)
		entry = self._entries.get(key) if key else None
		if not isinstance(entry, dict):
			return ()
		extensions = entry.get("extensions", ())
		return tuple(extension for extension in extensions if isinstance(extension, str))

	def all_extensions(self) -> tuple[str, ...]:
		extensions: list[str] = []
		seen: set[str] = set()
		for entry in self._entries.values():
			for extension in entry.get("extensions", ()) if isinstance(entry, dict) else ():
				if not isinstance(extension, str):
					continue
				if extension in seen:
					continue
				seen.add(extension)
				extensions.append(extension)
		return tuple(extensions) if extensions else (".java", ".py")


__all__ = ["JavaParser", "LanguageRegistry", "PythonParser", "TypeScriptParser"]
