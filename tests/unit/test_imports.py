"""First test"""
import apkg

def test_imports():
    """Test that apkg can be imported"""
    assert apkg.__version__ == "1.0.0"

def test_version_format():
    """Test version format"""
    parts = apkg.__version__.split(".")
    assert len(parts) == 3
