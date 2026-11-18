# Integration Guide

## Using APKG as a Library

### Basic Usage

```python
from apkg.pipeline import Pipeline

# Create pipeline
pipeline = Pipeline()

# Run analysis
result = pipeline.run('./path/to/repo')

# Access results
model = result['model']
errors = result['errors']
timing = result['timing']
```

### Using Individual Modules

**Example 1: Only scan files**

```python
from apkg.scanner import Scanner

scanner = Scanner('./repo')
files = scanner.scan()
print(f'Found {len(files)} Java files')
```

**Example 2: Detect framework**

```python
from apkg.detector import Detector

detector = Detector(java_files)
framework = detector.detect_framework()
build_tool = detector.detect_build_tool()
confidence = detector.get_confidence()
```

**Example 3: Parse and analyze**

```python
from apkg.parsers import JavaParser
from apkg.analyzer import Analyzer

parser = JavaParser(file_path)
ast = parser.parse()

analyzer = Analyzer([ast])
entities = analyzer.extract_entities()
relationships = analyzer.detect_relationships()
```

**Example 4: Build Knowledge Model**

```python
from apkg.model import ModelBuilder

builder = ModelBuilder(entities, relationships)
model = builder.build()

# Validate schema
if builder.validate_schema():
    json_output = builder.to_json()
```

### Module Communication Patterns

#### Pattern 1: Sequential Pipeline
Input -> Scanner -> Detector -> Parser -> Analyzer -> Model

Each module:
1. Takes output from previous
2. Adds processing
3. Passes to next

#### Pattern 2: Error Handling

Each module:
1. Validates input
2. Handles errors gracefully
3. Returns error report if needed

#### Pattern 3: Confidence Scoring

Every entity has:
1. Name and location
2. Detection method
3. Confidence score (0.0-1.0)
4. Evidence of detection

### Extending APKG

#### Adding a new Exporter

```python
from apkg.exporters import BaseExporter

class YAMLExporter(BaseExporter):
    def export(self, model: dict) -> str:
        """Export model to YAML format."""
        # Implementation
        return yaml_output
```

#### Adding a new Detector

```python
class CustomFrameworkDetector:
    def detect(self, files: List[Path]) -> bool:
        # Check for framework markers
        # Return boolean
```

### Performance Considerations

- Scanner: O(n) = number of files
- Parser: O(n*m) = files × code size
- Analyzer: O(n) = entities found
- ModelBuilder: O(n) = entities
- Exporters: O(n) = entities

**Total**: ~1s per 1000 files

### Error Codes Reference

| Code | Meaning | Action |
|------|---------|--------|
| PARSE_001 | Invalid Java syntax | Check file |
| LIMIT_001 | Too many files (>5K) | Analyze subset |
| INVALID_001 | Invalid config | Review settings |
| REL_001 | Relationship not found | Check entities |
