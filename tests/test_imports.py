"""First test"""
import apkg
from apkg.exporters import ComponentsExporter

def test_imports():
    """Test that apkg can be imported"""
    assert apkg.__version__ == "2.1.0.dev"

def test_version_format():
    """Test version format"""
    parts = apkg.__version__.split(".")
    assert len(parts) >= 3


def test_components_exporter_is_exported():
    assert ComponentsExporter is not None
